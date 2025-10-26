/**
 * Функция сброса фильтров. Использовать при каждной новой фильтрации
 * */
function resetFilters() {
    localStorage.setItem('filterFavorite', 'false');
    localStorage.setItem('filterAntic', 'false');
    localStorage.setItem('filterMiddleAge', 'false');
    localStorage.setItem('filterRenaissance', 'false');
    localStorage.setItem('filterNewTimes', 'false');
    localStorage.setItem('filterModernism', 'false');
    localStorage.setItem('filterFuture', 'false');

    //Очищаем фоновую картинку и музыку
    localStorage.removeItem('backGroundImage');
    localStorage.removeItem('backGroundMusic');

    //Очищаем список отфильтрованных айдишников в локалхосте
    let i = 0;
    while (true) {
        const value = localStorage.getItem(`list_of_ids[${i}]`);
        if (value === null) break;
        localStorage.removeItem(`list_of_ids[${i}]`);
        i++;
    }
}

/**
 * Метод устанавливает текущий фильтр согласно нажатой кнопке, а так же выбирает и заполняет фоновое изображение и фоновую музыку (если выбран тематический фильтр, не "избранное")
 * @param filter - имя фильтра
 * */
function setFilter(filter) { //Функция установки 1 фильтра в true
    resetFilters();
    localStorage.setItem(`${filter}`, 'true')

    if (filter !== 'filterFavorite') {
        localStorage.setItem('backGroundImage', `files/backgrounds/image-${filter}.jpg`);
        localStorage.setItem('backGroundMusic', `files/backgrounds/music-${filter}.mp3`);
    }
}

/**
 * Функция заполнение списка айдишников сохраненными в локал сторадж отфильтрованными айдишниками (после обновления фронта перезагрузкой страницы)
 * */
function getIdsFromLC(list_of_ids) {
    list_of_ids = []; //очищаем список

    let i = 0;
    while (true) {
        const value = localStorage.getItem(`list_of_ids[${i}]`);
        if (value === null) break;
        list_of_ids.push(value);
        i++;
    }
    return list_of_ids;
}

/**
 * Функция заполнение списка айдишников сохраненными в локал сторадж избранными айдишниками
 * */
function getFavoriteIdsFromLC(list_of_ids) {
    list_of_ids = []; //очищаем список
    let list_of_keys = [];

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.includes('favorite')) {
            list_of_keys.push(key);
        }
    }

    for (let i = 0; i < list_of_keys.length; i++) {
        const value = localStorage.getItem(`${list_of_keys[i]}`);
        list_of_ids.push(value);
    }

    return list_of_ids;
}

/**
 * Метод заполняет галерею маленькими картинками
 * @param i - слайд, на который попадает картинка (от 1 до 7)
 * @param id - id выбранного обьекта (для апи запроса)
 * */
function getLittleImages(id, i) {
    fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`)
        .then(res => res.json())
        .then(data => {

            const oldImage = document.getElementById(`swiper-slide-image-${i}`); //Очистка старой фото при наличии (для цикличной прокрутки)
            if (oldImage) {
                oldImage.remove()
            }

            const newImage = document.createElement('img');
            newImage.src = (data.primaryImageSmall && data.primaryImageSmall !== '') ? `${data.primaryImageSmall}` :'./files/no_photo.jpeg';
            newImage.alt = 'Пример';
            newImage.classList.add('swiper-slide-image');
            newImage.id = `swiper-slide-image-${i}`;

            const swipper_slide_container = document.getElementById(`swiper-slide-${i}`);
            swipper_slide_container.appendChild(newImage);

        })
        .catch(err => {
            console.log(err);
        })
}

/**
 * Метод заполняет основную инфу по обьекту - большую картинку и текстовое описание
 * @param id - id случайно выбранного обьекта
 * */
function getFullInfoBySingleObject(id) {
    fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`)
        .then(res => res.json())
        .then(data => {
            const textField = document.body.querySelector('.text-field');
            textField.innerHTML = "";
            textField.innerHTML = `Идентификационный номер: ${id} <br><br>
                Название: ${(data.title !== '' && data.title) ? data.title : 'Неизвестно'}<br><br>
                Период: ${(data.period !== '' && data.period) ? data.period : 'Неизвестен'}<br><br>
                Автор: ${(data.artistDisplayName !== '' && data.artistDisplayName) ? data.artistDisplayName : 'Неизвестен'}<br>
                ${(data.artistDisplayBio !== '' && data.artistDisplayName) ? data.artistDisplayName : ''}`;

            const newImage = document.createElement('img');
            newImage.src = data.primaryImage ? `${data.primaryImage}` : './files/no_photo.jpeg';
            newImage.alt = 'Пример';
            newImage.classList.add('pictureField');
            newImage.id = 'mainImage_id';

            const pictureField = document.body.querySelector('.picture-field-container');
            pictureField.appendChild(newImage);

            //Если обьект с данным id есть в фаворитах - рисуем кнопку "Добавлен в фавориты", если нет в фаворитах - рисуем кнопку "Не добавлен в фавориты"
            const value = localStorage.getItem(`favorite[${list_of_ids[currentPosition]}]`);
            if (value === null) {
                buttonAddFavorites.id = 'favorites_button-no';
            } else {
                buttonAddFavorites.id = 'favorites_button-yes';
            }

            //Зум изображения средствами JS
            let isClickedAgain = false;

            newImage.addEventListener('click', () => {
                let width = newImage.width;
                let height = newImage.height;

                //Отправляем сразу, запускаем каждыечетверть секунды и останавливаем через 5 сек
                function zoomIn() {

                    newImage.style.width = (width + 5) + 'px';
                    newImage.style.height = (height + 5) + 'px';

                    width += 5;
                    height += 5;
                }

                //Отправляем с задержкой 5 сек, запускаем каждые четверть секунды и останавливаем через 10 сек
                function zoomOut() {

                    width -= 5;
                    height -= 5;

                    newImage.style.width = (width - 5) + 'px';
                    newImage.style.height = (height - 5) + 'px';
                }
                if (!isClickedAgain) {
                    newImage.classList.remove('pictureField');
                    isClickedAgain = true;

                    let interval1 = setInterval(zoomIn, 250);
                    setTimeout(() => {
                        clearInterval(interval1);

                        let interval2 = setInterval(zoomOut, 250);
                        setTimeout(() => clearInterval(interval2), 5000);
                    }, 5000);
                }

                //Через 10 сек возвращаем класс изображению и значение false параметру isClickedAgain, разрешающее повторный зум;
                setTimeout(() => newImage.classList.add('pictureField'), 10000);
                setTimeout(() => {
                    isClickedAgain = false;
                }, 10000);
            })


        })
        .catch(err => {
            console.log(err);
        })
}

/**
 * Метод заполняет первичную галерею и инфу по первому обьекту после загрузки страницы или установки/резета фильтров
 * @params list_of_ids[i] - список переданных айдишников. Может быть пустым, тогда используется случайная генерация
 * */
function firstResults() {
    for (let i = currentPosition; i <= currentPosition + 6; i++) {

        if (!list_of_ids[i]) {
            list_of_ids[i] = (Math.floor(Math.random() * 490000) + 1)
        }
        getLittleImages(list_of_ids[i], i + 1);
    }
    getFullInfoBySingleObject(list_of_ids[currentPosition]);
}

/**
 * Обработчик клика на кнопку Следуюший (вправо). По клику меняется показ основной инфы на инфу по следующему обьекту. Синхронизировано с галереей
 * @params currentPosition - Порядковый номер элемента, по которому в текущий момент показываем полную инфу
 * @params Формулы loopCounter = loopCounter = Math.floor((currentPosition + 1)/7), currentPosition + 1 - (6 * loopCounter + (loopCounter - 1))  - формулы для цикличной передачи id-шника для очередного самого первого элемента свайпера.
 * У нас есть 1 2 3 4 5 6 7 слайдов, в них записываем изначально id 0 1 2 3 4 5 6, далее по циклу id 7 записываем на слайд 0 (8 на 1, 9 на 2 ...), далее на 1 слайд попадает 14, 21, 28 айдишники и тд..
 *
 * */
function nextButtonClick() {

    let button = document.body.querySelector('.swiper-button-next');
    button.addEventListener('click', () => {

        currentPosition += 1;

        //Если достигли максимума первоначально загруженных элементов, перезаписываем элементы новыми
        //Если есть айдишников в списке айдишников - берем его (для случаев с фильтрами), если нет - делаем новое рандомное значение (для случая без фильтров)
        if (!list_of_ids[currentPosition + 2]) {
            list_of_ids[currentPosition + 2] = Math.floor(Math.random() * 490000) + 1;
        }

        //При каждой смене обьекта удаляем элемент с фото, далее создаем новый с таким же id. При следующей смене удалится текущий созданный
        const oldImage = document.getElementById(`mainImage_id`);
        if (oldImage) {
            oldImage.remove()
        }

        if (currentPosition <= 5) {
            getFullInfoBySingleObject(list_of_ids[currentPosition]);
        } else {
            getFullInfoBySingleObject(list_of_ids[currentPosition + 1]); //Выводим основную инфу по обьекту, на который перешли

            getLittleImages(list_of_ids[currentPosition + 2], currentPosition + 2); //Выводим в слайд маленькую картинку следующего по списку обьекта
        }
    })
}

/**
 * Обработчик клика на кнопку Предыдущий (влево). По клику меняется показ основной инфы на инфу по предыдущему обьекту. Синхронизировано с галереей
 * @params currentPosition - Порядковый номер элемента, по которому в текущий момент показываем полную инфу
 * */
function previousButtonClick() {
    let button = document.body.querySelector('.swiper-button-prev');
    button.addEventListener('click', () => {

        //При каждой смене обьекта удаляем элемент с фото, далее создаем новый с таким же id. При следующей смене удалится текущий созданный
        const oldImage = document.getElementById(`mainImage_id`);
        if (oldImage) {
            oldImage.remove()
        }

        getFullInfoBySingleObject(list_of_ids[currentPosition - 1]);

        currentPosition -= 1;
    });
}

/**
 * Метод получает из апи список отфильтрованный айди и записывает на хранение в локалсторадж
 * @params data.objectIDs[i] - параметр id из ответа поставщика
 * @params list_of_ids[${i}] - хранилище id в локалсторадж
 * */
function filteredIdsList(filter) {
    fetch(`https://collectionapi.metmuseum.org/public/collection/v1/search?q=${filter}`)
        .then(res => res.json())
        .then(data => {

            //Очищаем список айдишников
            list_of_ids = [];

            //Очищаем список отфильтрованных айдишников в локалхосте
            let i = 0;
            while (true) {
                const value = localStorage.getItem(`list_of_ids[${i}]`);
                if (value === null) break;
                localStorage.removeItem(`list_of_ids[${i}]`);
                i++;
            }

            //Заполняем список отфильтрованных айдишников в локалхосте новыми айдишниками, полученными из api
            for (let i = 0; (i < data.objectIDs.length && i<= 200); i++) { //Лимит на 200 элементов
                list_of_ids[i] = data.objectIDs[i];
                localStorage.setItem(`list_of_ids[${i}]`, data.objectIDs[i])

                console.log('список отфильтрованныйх айдишников ' + localStorage.getItem(`list_of_ids[${i}]`)); //УБРАТЬ!!!!!!!!!!!!!!
            }

            window.location.reload(); //Перезагрузка страницы после выбора и заполнения новых айдишников, чтобы обновить фронт
        })
        .catch(err => {
            console.log(err);
        })
}

//todo Запуск перенести когда будет возможность запускать проект через https
let currentPosition = 0; //Порядковый номер элемента, по которому в текущий момент показываем полную инфу
let list_of_ids = []; // Список айдишников для первого показа. Заполняем случайными значениями во время заполнения галереи

//Заполнение айдишников после перезагрузки.
//Берем данные из LC favorite[], если выбран фильтр по Избранным, из list_of_ids[] - если другой фильтр, пустое (будет заполнятся случайными значениями) - если фильтры не выбраны
if (localStorage.getItem('filterFavorite') === 'true') {
    list_of_ids = getFavoriteIdsFromLC(list_of_ids);
    console.log('Полученные айдишники фаворитов после перезагрузки' + list_of_ids);
} else {
    list_of_ids = getIdsFromLC(list_of_ids);
    console.log('Полученные айдишники после перезагрузки' + list_of_ids);
}

//Заполнение инфо по первому обьекту и загрузка первых 7 фото
firstResults();
//Переключатель по кнопку "Следующий" - вправо
nextButtonClick(false, list_of_ids);
//Переключатель по кнопку "Предыдущий" - влево
previousButtonClick();

//КНОПКИ
let buttonFavorite = document.getElementById('favorites-choose');

let buttonAddFavorites = document.body.querySelector('.add-to-favorites');
let isMusicPlaying = false;
let buttonMusic = document.body.querySelector('.music');

let buttonAntic = document.getElementById('antic');
let buttonMiddleAge = document.getElementById('middle-age');
let buttonRenaissance = document.getElementById('renaissance');
let buttonNewTimes = document.getElementById('new-times');
let buttonModernism = document.getElementById('modernism');
let buttonFuture = document.getElementById('future');

//Фоновое изображение
let url = localStorage.getItem('backGroundImage')? localStorage.getItem('backGroundImage') : 'files/backgrounds/default.jpg';
const element = document.getElementById('content-container');
element.style.backgroundImage = `url('${url}')`;

//Фоновая музыка
let audioUrl = localStorage.getItem('backGroundMusic')? localStorage.getItem('backGroundMusic') : null;
const audio = new Audio(`${audioUrl}`);

//Пульсация кнопки музыки
gsap.registerPlugin(MotionPathHelper,TextPlugin)
let musicAnimation = gsap.to(".music", {
    scale: 1.2,
    opacity: 0.8,
    duration: 0.33,
    ease: "power1.inOut",
    yoyo: true, // Обратное воспроизведение для создания эффекта пульсации
    repeat: -1// Бесконечное повторение
});
musicAnimation.pause(); //При начально загрузке/перезагрузке страницы - паузим анимацию

buttonFavorite.addEventListener('click', () => {
    if (localStorage.getItem('filterFavorite') === 'false') {

        setFilter('filterFavorite');
        window.location.reload();

        buttonFavorite.id = 'filter-button-click';

    } else {
        window.location.reload();
        resetFilters();
    }
});

buttonAntic.addEventListener('click', () => {
    //При первом нажатии (когда фильтр не установлен) применяем фильтр (предварительно очистив все другие), выбираем и заполняем подходящие под фильтр айдишники из апи
    if (localStorage.getItem('filterAntic') === 'false') {

        setFilter('filterAntic');
        filteredIdsList('antic');

        buttonAntic.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }
});

buttonMiddleAge.addEventListener('click', () => {
    if (localStorage.getItem('filterMiddleAge') === 'false') {

        setFilter('filterMiddleAge');
        filteredIdsList('middle');

        buttonMiddleAge.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }
});

buttonRenaissance.addEventListener('click', () => {

    if (localStorage.getItem('filterRenaissance') === 'false') {

        setFilter('filterRenaissance');
        filteredIdsList('renaissance');

        buttonRenaissance.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }

});

buttonNewTimes.addEventListener('click', () => {
    if (localStorage.getItem('filterNewTimes') === 'false') {

        setFilter('filterNewTimes');
        filteredIdsList('new times');

        buttonNewTimes.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }
});

buttonModernism.addEventListener('click', () => {
    if (localStorage.getItem('filterModernism') === 'false') {

        setFilter('filterModernism');
        filteredIdsList('modernism');

        buttonModernism.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }
});

buttonFuture.addEventListener('click', () => {
    if (localStorage.getItem('filterFuture') === 'false') {

        setFilter('filterFuture');
        filteredIdsList('future');

        buttonFuture.id = 'filter-button-click';

    } else {
        resetFilters();
        window.location.reload();
    }
});

buttonAddFavorites.addEventListener('click', () => {
    const value = localStorage.getItem(`favorite[${list_of_ids[currentPosition]}]`);
    if (value === null) { //фаворит не добавлен, добавляем
        localStorage.setItem(`favorite[${list_of_ids[currentPosition]}]`, JSON.stringify(list_of_ids[currentPosition]));

        buttonAddFavorites.id = 'favorites_button-yes'; //Меняем кнопку на "Фаворит добавлен"

        gsap.to(".add-to-favorites", { //Анимация единочной пульсации кнопки при добавлении в Фавориты
            scale: 1.2,
            duration: 0.5,
            ease: "power1.inOut",
            yoyo: true,
            repeat: 1
        });

    } else { //фаворит добавлен, удаляем
        buttonAddFavorites.id = 'favorites_button-no'; //Меняем кнопку на "Фаворит не добавлен"
        localStorage.removeItem(`favorite[${list_of_ids[currentPosition]}]`)
    }
});

buttonMusic.addEventListener('click', () => {
    if (!isMusicPlaying) {
        isMusicPlaying = true;

        buttonMusic.id = 'play-music-yes';
        musicAnimation.play();

        audio.play().then(r => {
            console.log(r)
        });

    } else {
        isMusicPlaying = false;

        buttonMusic.id = 'play-music-no';
        musicAnimation.pause();

        audio.pause();
    }
});