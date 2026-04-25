/**
 * smallGO.js - Легкий обгортка для p5.js (WEBGL)
 */

// --- 1. ПЕРЕХОПЛЕННЯ КОНСОЛІ ---
(function() {
    const consoleElement = document.getElementById('custom-console');
    const oldLog = console.log;

    console.log = function(...args) {
        oldLog.apply(console, args);
        const message = args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg) : arg
        ).join(' ');

        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.textContent = message;
        
        if (consoleElement) {
            consoleElement.appendChild(entry);
            consoleElement.scrollTop = consoleElement.scrollHeight;
        }
    };
})();

// --- 2. ДОПОМІЖНІ ФУНКЦІЇ ---
const V = (...args) => createVector(...args);
const Deg = (angle) => (PI / 180) * angle;

// --- 3. ГЛОБАЛЬНИЙ МЕНЕДЖЕР ---
const GOGlobal = {
    objects: [],
    add(obj) { this.objects.push(obj); },
    preload() {
        console.log("Starting resources preload...");
        for (let obj of this.objects) {
            if (typeof obj.preload === 'function') obj.preload();
        }
    },
    draw() {
        for (let obj of this.objects) obj.draw();
    }
};

// --- 4. КЛАС ІГРОВОГО ОБ'ЄКТА (GO) ---

class GO {
    /**
     * @param {Object} config 
     * @param {p5.Vector} [config.hitBox] - Розміри коробки колізії (за замовчуванням 50,50,50)
     * @param {boolean} [config.drawHitBox] - Чи малювати хітбокс автоматично
     */
    constructor({ 
        img = null, 
        obj = null, 
        pos = V(0,0,0), 
        vel = V(0,0,0), 
        rot = V(0,0,0), 
        size = V(1,1,1), 
        active = true, 
        hitBox = V(50,50,50), 
        drawHitBox = false 
    } = {}) {
        this.imgSource = img;
        this.objSource = obj;
        this.pos = pos;
        this.vel = vel;
        this.rot = rot;
        this.size = size;
        this.active = active;
        
        this.hitBox = hitBox;       // Розмір зони зіткнення
        this.drawHitBox = drawHitBox; // Чи показувати її при малюванні

        this.texture = null;
        this.model = null;

        GOGlobal.add(this);
    }

    preload() {
        if (this.imgSource) {
            this.texture = loadImage(this.imgSource, 
                () => console.log(`Texture loaded: ${this.imgSource.substring(0, 20)}...`)
            );
        }
        if (this.objSource) {
            this.model = loadModel(this.objSource, true, 
                () => console.log(`Model loaded: ${this.objSource}`)
            );
        }
    }

    /**
     * Малює об'єкт та опціонально його хітбокс.
     */
    draw() {
        if (!this.active) return;
        
        this.pos.add(this.vel);
        
        push();
        translate(this.pos.x, this.pos.y, this.pos.z);
        
        // Малюємо основну модель
        push();
        rotateX(this.rot.x);
        rotateY(this.rot.y);
        rotateZ(this.rot.z);
        scale(this.size.x, this.size.y, this.size.z);
        
        if (this.texture) {
            noStroke();
            texture(this.texture);
        }
        
        if (this.model) {
            model(this.model);
        } else {
            // Якщо моделі немає, малюємо коробку розміром з хітбокс
            box(this.hitBox.x, this.hitBox.y, this.hitBox.z);
        }
        pop();

        pop();

        // Якщо активовано debug, малюємо хітбокс поверх
        if (this.drawHitBox) {
            this.drawDebug();
        }
    }

    /**
     * Перевірка зіткнення AABB
     */
    collision(other) {
        if (!this.active || !other.active) return false;

        // Враховуємо масштаб об'єкта для хітбокса
        let r1 = {
            x: (this.hitBox.x * this.size.x) / 2,
            y: (this.hitBox.y * this.size.y) / 2,
            z: (this.hitBox.z * this.size.z) / 2
        };
        let r2 = {
            x: (other.hitBox.x * other.size.x) / 2,
            y: (other.hitBox.y * other.size.y) / 2,
            z: (other.hitBox.z * other.size.z) / 2
        };

        return (Math.abs(this.pos.x - other.pos.x) < (r1.x + r2.x)) &&
               (Math.abs(this.pos.y - other.pos.y) < (r1.y + r2.y)) &&
               (Math.abs(this.pos.z - other.pos.z) < (r1.z + r2.z));
    }

    /**
     * Окремий метод для малювання рамки (Debug)
     */
    drawDebug(col = 'rgba(0, 255, 0, 0.5)') {
        push();
        noFill();
        stroke(col);
        strokeWeight(1);
        translate(this.pos.x, this.pos.y, this.pos.z);
        // Хітбокс AABB зазвичай не обертається, тому малюємо без rotate
        box(this.hitBox.x * this.size.x, this.hitBox.y * this.size.y, this.hitBox.z * this.size.z);
        pop();
    }
}

// --- 5. ІНСТРУМЕНТИ ВІЗУАЛІЗАЦІЇ ---
function drawGizmo() {
    push();
    resetMatrix(); 
    let size = 60;
    translate(width / 2 - size - 20, -height / 2 + size + 20, 0);

    let camMatrix = drawingContext.uMvcMatrix; 
    if (camMatrix) {
        applyMatrix(
            camMatrix[0], camMatrix[1], camMatrix[2], 0,
            camMatrix[4], camMatrix[5], camMatrix[6], 0,
            camMatrix[8], camMatrix[9], camMatrix[10], 0,
            0, 0, 0, 1
        );
    }

    strokeWeight(3);
    const len = 40;
    stroke(255, 50, 50); line(0, 0, 0, len, 0, 0); // X
    stroke(50, 255, 50); line(0, 0, 0, 0, len, 0); // Y
    stroke(50, 50, 255); line(0, 0, 0, 0, 0, len); // Z
    pop();
}

/* =========================================================================
  ПРИКЛАД (sketch.js)
  cat = new GO({ 
    obj: 'model/cat.obj', 
    pos: V(0,0,0), 
    hitBox: V(40, 30, 80), // точні розміри кота
    drawHitBox: true       // тепер хітбокс малюється сам!
  });
========================================================================= */