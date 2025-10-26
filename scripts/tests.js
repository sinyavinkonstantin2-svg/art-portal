// import * as api from "./api.js";

//todo Можно будет переключать использование методов отсюда, для дебага, когда подключим https сервер

function setFilter(filter) { //Функция установки 1 фильтра в true
    resetFilters();
    localStorage.setItem(`${filter}`, 'true')

    if (filter !== 'filterFavorite') {
        localStorage.setItem('backGroundImage', `files/backgrounds/image-${filter}.jpg`);
        localStorage.setItem('backGroundMusic', `files/backgrounds/music-${filter}.mp3`);

        console.log('Картинка ' + localStorage.getItem('backGroundImage'));
        console.log('Муззыка ' + localStorage.getItem('backGroundMusic'));
    }
}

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

    console.log('Список ключиков' + list_of_keys);
    console.log('Список айдишников-фаворитов' + list_of_ids);

    return list_of_ids;
}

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
            swipper_slide_container.textContent = `id = ${id}`;
            swipper_slide_container.appendChild(newImage);

        })
        .catch(err => {
            console.log(err);
        })
}

function nextButtonClick() {

    let button = document.body.querySelector('.swiper-button-next');
    button.addEventListener('click', () => {

        currentPosition += 1;

        //Если достигли максимума первоначально загруженных элементов, перезаписываем элементы новыми
        //Если есть айдишников в списке айдишников - берем его (для случаев с фильтрами), если нет - делаем новое рандомное значение (для случая без фильтров)
        if (!list_of_ids[currentPosition + 2]) {
            list_of_ids[currentPosition + 2] = Math.floor(Math.random() * 490000) + 1;
        }

        console.log('Следующий слайд ' + (currentPosition + 2))
        console.log('Следующий элемент коллекции ' + list_of_ids[currentPosition + 2])

        //При каждой смене обьекта удаляем элемент с фото, далее создаем новый с таким же id. При следующей смене удалится текущий созданный
        const oldImage = document.getElementById(`mainImage_id`);
        if (oldImage) {
            oldImage.remove()
        }

        if (currentPosition <= 5) {
            getFullInfoBySingleObject(list_of_ids[currentPosition]);
            console.log('Текущий слайд ' + (currentPosition + 1) );
            console.log('Элемент коллекции ' + list_of_ids[currentPosition])
        } else {
            getFullInfoBySingleObject(list_of_ids[currentPosition + 1]); //Выводим основную инфу по обьекту, на который перешли

            getLittleImages(list_of_ids[currentPosition + 2], currentPosition + 2); //Выводим в слайд маленькую картинку следующего по списку обьекта

            console.log('Текущий слайд ' + (currentPosition + 1) );
            console.log('Текущий элемент коллекции ' + list_of_ids[currentPosition + 1])

        }
    })
}

//Проверка заполнения айдишников после перезагрузки.
//Берем данные из LC favorite[], если выбран фильтр по Избранным, из list_of_ids[] - если другой фильтр, пустое (будет заполнятся случайными значениями) - если фильтры не выбраны
if (localStorage.getItem('filterFavorite') === 'true') {
    list_of_ids = getFavoriteIdsFromLC(list_of_ids);
    console.log('Полученные айдишники фаворитов после перезагрузки' + list_of_ids);
} else {
    list_of_ids = getIdsFromLC(list_of_ids);
    console.log('Полученные айдишники после перезагрузки' + list_of_ids);
}

