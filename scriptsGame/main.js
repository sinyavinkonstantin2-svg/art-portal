import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

//Служебные переменные
let camera, scene, renderer;
let cube;
let cubeGeometry;
let materials;

let spotLightPlayer;

let animationIdX; //id анимации вращения кубика по осям Х У Z, используются для остановки анимации
let animationIdY;
let animationIdZ;

const loader = new THREE.TextureLoader();
const clock = new THREE.Clock();

const normals = [ //Векторные нормали для поиска верхних граней куба
    new THREE.Vector3( 0,  1,  0), // Верх
    new THREE.Vector3( 0, -1,  0), // Низ
    new THREE.Vector3( 0,  0,  1), // Перед
    new THREE.Vector3( 0,  0, -1), // Зад
    new THREE.Vector3(-1,  0,  0), // Левая
    new THREE.Vector3( 1,  0,  0), // Правая
];

let rotating = true;

//Игровые переменные

//Игроки
const canvasP1 = document.createElement('canvas');
const contextP1 = canvasP1.getContext('2d');

const canvasP2 = document.createElement('canvas');
const contextP2 = canvasP2.getContext('2d');

//Изображения на фишках и на гранях игрового куба
const colorMap = [
    '../filesGame/abstraction.jpg',
    '../filesGame/battle.jpg',
    '../filesGame/landscape.jpg',
    '../filesGame/portrait.jpg',
    '../filesGame/mythology.jpg',
    '../filesGame/naturmort.jpg'
]

let colorSetup = [0, 1, 2, 3, 4, 5];

let currenPlayer = 1; //Какой игрок ходит в текущем ходу

let player1Score = 0;
let player2Score = 0;

let playerOneWinChipPos = -50; //Позиция на поле игрока, куда перемещаем фишку в случае угадывания
let playerTwoWinChipPos = -50;

let isCubeThrow = false; //Переменная-индикатор. Был ли брошен кубик или нет
let cubeCount; // Цифровое значение верхней грани куба, выпавшее после броска
let cubeResult; //Изображение, выпавшее на верхней грани кубика после броска (Изображение, которое должен угадать игрок)
let chipResult;

/**
 * Функция создает невидимое игровое поле размером 1000 на 1000 и сверху накладывает сетку 10 на 10 ячеек
 * */
function createGround() {
    // Игровое поле - сетка
    const gridHelper = new THREE.GridHelper( 1000, 10 );
    scene.add( gridHelper );
}

/**
 * Функция создает поля для 2 игроков и делает им первичную надпись Игрок 1 Счет 0, Игрок 2 Счет 0
 * */
//todo Добавить еще несколько игроков
function addPlayers() {
    // Настраиваем фон
    contextP1.fillStyle = '#0000FF'; // Синий фон
    contextP1.fillRect(0, 0, canvasP1.width, canvasP1.height);

    // Настраиваем текст
    contextP1.font = 'Bold 30px Arial';
    contextP1.fillStyle = '#ffffff'; // Белый текст
    contextP1.textAlign = 'center';
    contextP1.textBaseline = 'middle';
    contextP1.fillText(`Игрок 1 Счет: ${player1Score}`, canvasP1.width / 2, canvasP1.height / 8);

    const textureP1 = new THREE.CanvasTexture(canvasP1);
    textureP1.needsUpdate = true;

    const materialP1 = new THREE.MeshStandardMaterial({
        map: textureP1,
        side: THREE.DoubleSide
    });

    const geometryP1 = new THREE.PlaneGeometry(250, 400); // Размер плоскости
    const playGroundP1 = new THREE.Mesh(geometryP1, materialP1);

    playGroundP1.position.set(-700, 0, 0);
    playGroundP1.rotateX(-Math.PI / 2 );

    //ВТОРОЙ ИГРОК
    contextP2.fillStyle = '#FF0000'; // Красный фон
    contextP2.fillRect(0, 0, canvasP2.width, canvasP2.height);

    contextP2.font = 'Bold 30px Arial';
    contextP2.fillStyle = '#ffffff'; // Белый текст
    contextP2.textAlign = 'center';
    contextP2.textBaseline = 'middle';
    contextP2.fillText(`Игрок 2 Счет: ${player2Score}`, canvasP2.width / 2, canvasP2.height / 8);

    const textureP2 = new THREE.CanvasTexture(canvasP2);
    textureP2.needsUpdate = true;

    const materialP2 = new THREE.MeshStandardMaterial({
        map: textureP2,
        side: THREE.DoubleSide
    });

    const geometryP2 = new THREE.PlaneGeometry(250, 400); // Размер плоскости
    const playGroundP2 = new THREE.Mesh(geometryP2, materialP2);

    playGroundP2.position.set(700, 0, 0);
    playGroundP2.rotateX(-Math.PI / 2 );

    scene.add(playGroundP1);
    scene.add(playGroundP2);
}

/**
 * Функция создает игровой кубик с гранями = изображениям на фишках
 * */
function createCube() {
    cubeGeometry = new THREE.BoxGeometry( 100, 100, 100 );

    materials = [
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[0]]) } ),
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[1]])}  ),
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[2]])}  ),
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[3]])}  ),
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[4]])}  ),
        new THREE.MeshStandardMaterial( { map: loader.load(colorMap[colorSetup[5]])}  ),
    ];

    cube = new THREE.Mesh(cubeGeometry, materials);
    cube.position.set(0, 200, 0);
    cube.name = 'cube';
    scene.add( cube );

    setTimeout(render, 200)
}

/**
 * Функция создает 72 фишки с изображениями 6 видов - как на гранях куба.
 * */
function createChips() {
    for (let x = -450; x<= 450; x+=100) {
        for (let z = -450; z<= 450; z+=100) {

            if ( ((x < -150 || x > 150) || (z < -150 || z > 150)) && ((x !== z) && (x !== -z)) ) { //Очищаем центр и убираем фишки с диагоналей


                const color = Math.floor(Math.random() * (5 + 1))

                const cubeGeometry = new THREE.BoxGeometry( 90, 90, 1 );
                const materials = [
                    new THREE.MeshBasicMaterial( { color: '#000000', side: THREE.DoubleSide } ),
                    new THREE.MeshBasicMaterial( { color: '#000000', side: THREE.DoubleSide } ),
                    new THREE.MeshBasicMaterial( { color: '#000000', side: THREE.DoubleSide } ), //верх. Будет рандомной картинкой (пока рандомный цвет)
                    new THREE.MeshBasicMaterial( { color: '#000000', side: THREE.DoubleSide } ), //Низ. Будет желтым
                    new THREE.MeshBasicMaterial( { map: loader.load(colorMap[color])} ), //верх. Будет рандомной картинкой (пока рандомный цвет)
                    new THREE.MeshBasicMaterial( { color: '#f4f716', side: THREE.DoubleSide } ),
                ];

                const objectXZColor = new THREE.Mesh(cubeGeometry, materials);
                objectXZColor.position.set(x, 0, z);
                objectXZColor.rotateX( - Math.PI / 2 );
                objectXZColor.rotateY(Math.PI);

                objectXZColor.name = `${colorMap[color]}`; //Имя фишки будет равно названию его картинки. По этому параметру потом будет сравнивать результат, выпавший на кубе с выбранной фишкой
                scene.add( objectXZColor );
            }
        }
    }
}

/**
 * Функция инициализация игры. Включает в себя создание сцены, постановку камеры и света, а так же инициализацию методов создания поля, игроков, кубика и фишек.
 * */
function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color( 0xf0f0f0 );

    renderer = new THREE.WebGLRenderer( { antialias: true } );
    renderer.setPixelRatio( window.devicePixelRatio );
    renderer.setSize( window.innerWidth, window.innerHeight );
    document.body.appendChild( renderer.domElement );

    //Камера
    camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 1, 10000 );
    camera.position.set( 0, 1500, 500 );
    camera.lookAt( 0, 0, 0 );

    // Свет
    const ambientLight = new THREE.AmbientLight( 0x606060, 3 );
    scene.add( ambientLight );

    //Направленный свет на кубик
    const directLightCube = new THREE.DirectionalLight( 0xffffff, 2 );
    directLightCube.position.set( -50, 300, 50 );
    scene.add( directLightCube );

    //Направленный свет-лампочка у активного игрока  - игрока 1 по умолчанию
    spotLightPlayer = new THREE.PointLight( 0xffffff, 15000, 100 );
    spotLightPlayer.position.set( -815, 2, -185 );
    scene.add( spotLightPlayer );

    //Свободная камера
    const controls = new OrbitControls( camera, renderer.domElement );
    controls.addEventListener( 'change', render );
    controls.update();

    //Зум
    window.addEventListener( 'resize', onWindowResize );
    function onWindowResize() {

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize( window.innerWidth, window.innerHeight );

        render();

    }

    //Создаем игровое поле
    createGround();

    //Создаем игроков
    addPlayers();

    //Создаем игровой кубик
    createCube();

    //Создаем игровые фишки
    createChips();
}

/**
 * Функция общей анимации вращения кубика с заранее известным результатом (берется рандомно из 6 предоставленных изображений = изображениям на фишках)
 * */
function animateCube() {
    let rotations = [
        {
            result: colorMap[2] // Верхняя грань - Пейзаж
        },
        {
            result: colorMap[3] //Боковая грань, лицом к камере - Мифология
        },
        {
            result: colorMap[4] //Нижняя грань, Портрет
        },
        {
            result: colorMap[5]  //Боковая грань, лицом от камеры - Натюрморт
        },
        {
            result: colorMap[1] // Левая боковая грань, Баталия
        },
        {
            result: colorMap[0] // Правая боковая грань, Абстракция
        }
    ]

    if (!isCubeThrow) {

        cubeCount = Math.floor(Math.random() * (5 + 1)) //Загадываем случайное число от 0 до 5 = грани куба, которая выпадет при броске

        cubeResult = rotations[cubeCount].result; //Выпавшее на кубике изображение

        //Запускаем на 2 сек анимации вращение по X и Z с имитацией падения кубика вниз
        startAnimationX();
        startAnimationZ();
        setTimeout(stopAnimationXZ, 2000)

        //Через 2 секунды запускаем поиск загаданной грани и останавливаемся, когда находим ее
        setTimeout(animationXY, 2000)
        isCubeThrow = true;
    }
}

/**
 * Функция нахождения нужной грани куба сверху. Когда искомая грань по уровню допуска maxDot приближается к верхней грани, функция дает сигнал об остановке вращения
 * */
function getTopFaceIndex() {
    let maxDot = 0.97; //уровень допустимого приближения текущего положения грани куба к "верху" и абсолютной параллельности
    let topFaceIdx = -1;
    const worldUp = new THREE.Vector3(0, 1, 0);

    normals.forEach((n, i) => {
        // Переводим нормаль грани в мировые координаты
        const normWorld = n.clone().applyQuaternion(cube.quaternion);
        // Чем больше dot (скалярное произведение), тем ближе грань к "верху"
        const dot = normWorld.dot(worldUp);
        if(dot > maxDot) {
            maxDot = dot;
            topFaceIdx = i;
        }
    });
    return topFaceIdx; // 0 — верх, 1 — низ, 2 — передняя грань, 3 — задняя грань, 4 — левая, 5 — правая
}

/**
 * Функция анимации вращения кубика по осям Х и У до момента, пока не будет верхей нужная нам грань.
 * */
function animationXY() {
        requestAnimationFrame(animationXY);

        if (rotating) {
            // Вращаем куб
            cube.rotation.x += 0.09;
            cube.rotation.y += 0.11;

            // startAnimationX(); Эти анимации сильно перегружают систему, пока без них
            // startAnimationY();

            const idx = getTopFaceIndex();

            if (idx === cubeCount) { //Когда найдена загаданная нами грань - останавливаем вращение
                rotating = false;
                // cancelAnimationFrame(animationIdX);
                // cancelAnimationFrame(animationIdY);
            }
        }

        renderer.render(scene, camera);
}

/**
 * Функция анимации вращения кубика по оси X
 * */
function startAnimationX() {
    function animate() {
        animationIdX = requestAnimationFrame( animate );

        // Получаем дельту времени
        const delta = clock.getDelta();

        // Скорость вращения. Прихождение x * Math.PI угла поворота за 2 секунды
        const rotationSpeed = (10 * Math.PI) / 2;

        // Вращаем объект с учетом дельты времени
        cube.rotation.x += rotationSpeed * delta;

        renderer.render(scene, camera);
    }
    animate();
}

/**
 * Функция анимации вращения кубика по оси Y
 * */
function startAnimationY() {
    function animate() {
        animationIdY = requestAnimationFrame( animate );

        // Получаем дельту времени
        const delta = clock.getDelta();

        // Скорость вращения. Прихождение x * Math.PI угла поворота за 2 секунды
        const rotationSpeed = (10 * Math.PI) / 2;

        // Вращаем объект с учетом дельты времени
        cube.rotation.y += rotationSpeed * delta;

        renderer.render(scene, camera);
    }
    animate();
}

/**
 * Функция анимации вращения кубика по оси Z + анимация падения кубика вниз
 * */
function startAnimationZ() {
    function animate() {
        animationIdZ = requestAnimationFrame( animate );

        // Получаем дельту времени
        const delta = clock.getDelta();

        // Скорость вращения
        const rotationSpeed = (2 * Math.PI) / 2;

        // Вращаем объект с учетом дельты времени
        cube.rotation.z += rotationSpeed * delta;

        cube.position.set( 0, cube.position.y - 0.65,  0 ); //Падение кубика вниз добавим здесь, в Z вращении, тк она не используется в анимации поиска нужной грани

        renderer.render(scene, camera);
    }
    animate();
}

/**
 * Остановка анимации вращения кубика по осям X Z + разрешение для анимации нахождения нужной грани
 * */
function stopAnimationXZ() {
    cancelAnimationFrame(animationIdX);
    cancelAnimationFrame(animationIdZ);
    rotating = true;
}

/**
 * Функция пересоздания кубика после раунда игры
 * */
function resetCube() {
    cube.position.set(0, 200, 0);
}

/**
 * Функция описывающая успешный ход игрока, когда игрок угадал картинку, выпавшую на кубе.
 * Уагаданная фишка перемещается на поле игрока
 * Счетчик увеличивается на 1
 * Счет на табло игрока увеличивается на 1
 * */
function playerSuccessMove() {

    chipResult.rotateX(Math.PI / 12); //Делаем наклон для эффекта стопки фишек на поле игрока

    if (currenPlayer === 1) {

        chipResult.position.set( -700, 25, playerOneWinChipPos); //Если угадал - переставляем фишку на поле игрока
        playerOneWinChipPos += 5; //Изменяем координаты для следующей фишки

        player1Score ++; //Увеличиваем счет игрока

    } else {
        chipResult.position.set( 700, 25, playerTwoWinChipPos);
        playerTwoWinChipPos += 5;

        player2Score ++;
    }

    addPlayers(); //Обновляем счет
    renderer.render(scene, camera);
}

/**
 * Функция описывающая неудачный ход игрока. Фишка переворачивается обратно
 * */
function playerFailedMove() {
    chipResult.rotateY(Math.PI); //Если не угадали - возвращаем фишку в перевернутое положение
    renderer.render(scene, camera);
}

/**
 * Функция описывающая смену хода
 * Меняется игрок - если ходил 1, будет ходить 2. Если ходил 2, будет ходить 1.
 * Сбрасывается очередность броска. Теперь доступен бросок кубика, выбор фишки недоступен
 * Сбрасывается сам кубик. Возвращается наверх
 * Переключается направленный свет на того игрока, кому ходить
 * */
function playersMoveChange() {
    if (currenPlayer === 1) {
        currenPlayer = 2; //смена игрока
        spotLightPlayer.position.set( 815, 2, -185 );
    } else {
        currenPlayer = 1;
        spotLightPlayer.position.set( -815, 2, -185 );
    }

    isCubeThrow = false; //Открываем возможность броска кубика, запрещаем выбор фишки
    resetCube(); //Обновляем кубик
}

/**
 * Функция окончание игры. Если один из игроков набрал больше половины фишек (72/2 + 1) - он победил!
 * */
function endGame() {
    if (player1Score === 37) {
        alert('Игра окончена! Победил игрок 1, поздравляем!!!');
    } else if (player2Score === 37) {
        alert('Игра окончена! Победил игрок 2, поздравляем!!!');
    }
}

function render() {
    renderer.render( scene, camera );
}

//Действия при клике мыши на кубик или фишку
window.addEventListener('click', (event) => {

    const mouse = new THREE.Vector2(); //координаты клика
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1; //нормализованные координаты
    mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;


    // Луч
    const raycaster  = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);


    //Действия при пересечении луча и обьекта
    const intersects = raycaster.intersectObjects(scene.children);
    if (intersects.length > 0) {
        if (intersects[0].object.name === 'cube') { // Если кликаем на кубик

            animateCube();

        } else if (isCubeThrow) { //Если кликаем на фишку и уже был брошен кубик

            chipResult = intersects[0].object;
            chipResult.rotateY(Math.PI); //Переворачиваем фишку
            renderer.render(scene, camera);

            if (chipResult.name === cubeResult) { //Если изображения на фишке и на кубике совпали
                setTimeout(playerSuccessMove, 1500);
            } else {
                setTimeout(playerFailedMove, 1500);
            }
            setTimeout(playersMoveChange, 2000); //Смена хода
            setTimeout(endGame, 2000); //Конец игры, если наступил
        }
    }

});

init();
render();