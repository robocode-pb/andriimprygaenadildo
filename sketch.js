let cat;

function preload() {
  // Створюємо об'єкт правильно
  cat = new GO({
    img: 'model/cat.jpg',
    obj: 'model/cat.obj',
    // Використовуємо Deg() для кутів, щоб було зрозуміло
    rot: V(Deg(90), 0, Deg(90)), 
    hitBox: V(50, 50, 50),
    drawHitBox: true 
  });

  GOGlobal.preload();
}

function setup() {
  // windowHeight - 160 залишаємо як у тебе
  createCanvas(windowWidth, windowHeight - 160, WEBGL);
}

function draw() {
  background(25);
  
  // Додамо трохи більше світла, щоб точно побачити модель
  ambientLight(200);
  directionalLight(255, 255, 255, 0, 1, -1);

  orbitControl();

  if (cat) {
    // 0.1 радіана за кадр — це дуже швидке обертання. 
    // Спробуй 0.01 для плавності.
    cat.rot.y += 0.02;
    
    cat.pos.y += 1;
    if (cat.pos.y > 100) cat.pos.y = -100; // Повертаємо трохи вище
  }

  // Малюємо всі GO об'єкти
  GOGlobal.draw();
  
  // Малюємо осі, щоб розуміти де центр
  drawGizmo();
}