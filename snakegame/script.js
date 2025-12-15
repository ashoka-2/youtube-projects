

// Board element ko select kar rahe hain jahan game chalega
let board = document.querySelector(".board");
// Start, Restart aur Game Over UI elements ko select kar rahe hain
const startbutton = document.querySelector(".btn-start")
const modal = document.querySelector(".modal")
const startgame = document.querySelector(".start-game")

const gameover = document.querySelector(".game-over")
const restartbutton = document.querySelector(".btn-restart")

// Score aur Time dikhane wale elements
const highscoreElement = document.querySelector("#high-score")
const scoreElement = document.querySelector("#score")
const timeElement = document.querySelector("#time")

// LocalStorage se highscore le rahe hain, agar nahi hai to 0 maano
let highscore = localStorage.getItem("highscore") || 0;
let score = 0;
let time = `00-00`; 
// Screen par highscore update kar rahe hain
highscoreElement.innerText = highscore

// Ek block ka size define kiya (50px by 50px)
const blockheight = 50
const blockwidth = 50

// Calculate kar rahe hain ki board mein kitne columns aur rows fit honge
let cols = Math.floor(board.clientWidth / blockwidth)
let rows = Math.floor(board.clientHeight / blockheight)

// Blocks ko store karne ke liye ek array banaya (quick access ke liye)
let blocks = [];

// Snake ka initial position set kiya (Array of objects)
let snake = [
    { x: 1, y: 3 }
];

// Default direction 'right' set ki hai
let direction = "right"
let interval = null;      // Game loop ke liye variable
let timeinterval = null;  // Timer ke liye variable


// --- FUNCTION: SAFE FOOD GENERATION ---
// Ye function ensure karta hai ki food kabhi snake ke upar spawn na ho
function generateFood() {
    let newFood;
    let isOnSnake;

    // do-while loop: Ye tab tak chalega jab tak humein safe jagah nahi milti
    do {
        // Random row aur col generate kar rahe hain
        newFood = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };

        // Check kar rahe hain: Kya ye naya food snake ki body ke kisi bhi part par hai?
        // .some() true return karega agar koi match mila
        isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);

    } while (isOnSnake); // Agar snake ke upar hai, to wapas loop chalao
    
    return newFood; // Safe position return karo
}

// Old code (commented as per request)
// let food = {
//     x:Math.floor(Math.random()*rows),
//     y:Math.floor(Math.random()*cols)
// }

// Game start hone se pehle pehla food generate kar rahe hain
let food = generateFood();


// --- GRID CREATION ---
// Loops chala kar board par div blocks bana rahe hain
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div')
        block.classList.add("block")
        board.appendChild(block)

        // block.innerHTML = `${row}-${col}`

        // Blocks array mein store kar rahe hain taaki coordinates se access kar sakein
        blocks[`${row}-${col}`] = block
    }
}


// --- MAIN GAME LOOP (RENDER FUNCTION) ---
function render() {
    let head = null

    // Food wali class add kar rahe hain taaki khana dikhe
    blocks[`${food.x}-${food.y}`].classList.add("food")

    // --- SNAKE MOVEMENT LOGIC ---
    // Direction ke hisaab se naya head calculate kar rahe hain
    if (direction === "left") {
        head = { x: snake[0].x, y: snake[0].y - 1 }
    } else if (direction === "right") {
        head = { x: snake[0].x, y: snake[0].y + 1 }
    } else if (direction === "down") {
        head = { x: snake[0].x + 1, y: snake[0].y }
    } else {
        head = { x: snake[0].x - 1, y: snake[0].y }
    }

    // --- WALL WRAP-AROUND LOGIC (Magic Walls) ---
    // Agar snake upar wali diwar se bahar gaya, to neeche se niklega
    if (head.x < 0) {
        head.x = rows - 1;
    }
    // Agar neeche wali diwar se bahar gaya, to upar se niklega
    else if (head.x >= rows) {
        head.x = 0;
    }

    // Agar left wali diwar se bahar gaya, to right se niklega
    if (head.y < 0) {
        head.y = cols - 1;
    }
    // Agar right wali diwar se bahar gaya, to left se niklega
    else if (head.y >= cols) {
        head.y = 0;
    }

    
    // --- SELF COLLISION CHECK ---
    // Check kar rahe hain: Kya naya head snake ki khud ki body se takra raha hai?
    let isSelfCollision = snake.some(segment => segment.x === head.x && segment.y === head.y);

    // Agar khud se takraya to GAME OVER
    if (isSelfCollision) {
        clearInterval(interval);      // Game roko
        modal.style.display = "flex"; // Modal dikhao
        startgame.style.display = "none";
        gameover.style.display = "flex"; // Game Over screen dikhao
        clearInterval(timeinterval);  // Timer roko
        return; // Function yahi khatam
    };

    // --- EATING FOOD LOGIC ---
    // Agar head aur food ke coordinates same hain
    if (head.x === food.x && head.y === food.y) {
        // Purane food ko hatao
        blocks[`${food.x}-${food.y}`].classList.remove("food")

        // food = {  x:Math.floor(Math.random()*rows),
        // y:Math.floor(Math.random()*cols)}
        
        // Naya safe food generate karo
        food = generateFood();

        // Naye food ko display karo
        blocks[`${food.x}-${food.y}`].classList.add("food")

        // Snake ki length badhane ke liye hum 'pop()' skip karte hain, isliye push kiya (dummy push, logic niche handle hota hai)
        snake.push(head)

        // Score update karo
        score += 1
        scoreElement.innerText = score

        // Highscore update check
        if (score > highscore) {
            highscore = score
            localStorage.setItem("highscore", highscore.toString())
        }
    }


    // --- CLEAR OLD SNAKE VISUALS ---
    // Snake move hone se pehle purani classes hata rahe hain
    // snake.forEach(segment=>{
    // blocks[`${segment.x}-${segment.y}`].classList.remove("fill")})
    snake.forEach(segment => {
        if (blocks[`${segment.x}-${segment.y}`]) {
            // Teeno classes (head, body, tail) remove kar rahe hain
            blocks[`${segment.x}-${segment.y}`].classList.remove("snake-head", "snake-body", "snake-tail");
        }
    });

    // --- UPDATE SNAKE ARRAY ---
    snake.unshift(head); // Naya head aage jodo
    snake.pop();         // Piche se poonch kaato (Move effect)


    // --- DRAW NEW SNAKE VISUALS ---
    // Ab naye positions par sahi classes laga rahe hain
    snake.forEach((segment, index) => {
        let block = blocks[`${segment.x}-${segment.y}`];
        
        if (!block) return; // Safety check

        // Agar index 0 hai, matlab ye HEAD hai
        if (index === 0) {
            block.classList.add("snake-head");
        } 
        // Agar ye last element hai, matlab ye TAIL hai
        else if (index === snake.length - 1) {
            block.classList.add("snake-tail");
        } 
        // Baaki sab BODY hai
        else {
            block.classList.add("snake-body");
        }
    });
    
    // Old sheryians code
    // snake.forEach(segment=>{
    // blocks[`${segment.x}-${segment.y}`].classList.add("fill")})
}


// --- START BUTTON LISTENER ---
startbutton.addEventListener("click", function () {
    modal.style.display = "none";

    // Game loop shuru (har 200ms mein render call hoga)
    interval = setInterval(() => {
        render()
    }, 200);

    // Timer shuru (har 1 second mein update)
    timeinterval = setInterval(() => {
        let [min, sec] = time.split("-").map(Number)

        if (sec == 59) {
            min += 1
            sec = 0
        } else {
            sec += 1
        }

        time = `${min}-${sec}`;
        timeElement.innerHTML = time
    }, 1000)
})

// Restart button listener
restartbutton.addEventListener("click", restartgame)


// --- RESTART GAME FUNCTION ---
function restartgame() {
    // Variables reset kar rahe hain
    highscoreElement.innerText = highscore
    score = 0
    time = `00-00`
    scoreElement.innerText = score
    timeElement.innerText = time

    // Screen se food hata rahe hain
    blocks[`${food.x}-${food.y}`].classList.remove("food")

    // Old sheryians code
    // snake.forEach(segment=>{
    // blocks[`${segment.x}-${segment.y}`].classList.remove("fill")})

    // Screen se purana snake hata rahe hain

    snake.forEach(segment => {
        if (blocks[`${segment.x}-${segment.y}`]) {
            blocks[`${segment.x}-${segment.y}`].classList.remove("snake-head", "snake-body", "snake-tail");
        }
    })
    
    // Direction reset
    direction = "down"

    // Modal band karo
    modal.style.display = "none";
    
    // Snake ko wapas chhota kar do
    snake = [{ x: 1, y: 3 }];


    // Naya food generate karo
    food = generateFood();

    //  food = {x:Math.floor(Math.random()*rows),
    //     y:Math.floor(Math.random()*cols)}
    
    

    // Game loop wapas start
    interval = setInterval(() => {
        render()
    }, 200);

    // Timer wapas start
    timeinterval = setInterval(() => {
        let [min, sec] = time.split("-").map(Number)

        if (sec == 59) {
            min += 1
            sec = 0
        } else {
            sec += 1
        }

        time = `${min}-${sec}`;
        timeElement.innerHTML = time
    }, 1000)
}


// --- KEYBOARD CONTROLS ---
addEventListener("keydown", function (event) {
    // Check kar rahe hain ki user opposite direction mein na jaye
    // Jaise agar 'down' ja raha hai to 'up' allowed nahi hai
    if ((event.key == "ArrowUp" || event.key == "w" || event.key == "W") && direction !== "down") {
        direction = 'up'
    }
    else if ((event.key == "ArrowDown" || event.key == "s" || event.key == "S") && direction !== "up") {
        direction = "down"
    }
    else if ((event.key == "ArrowLeft" || event.key == "a" || event.key == "A") && direction !== "right") {
        direction = "left"
    }
    else if ((event.key == "ArrowRight" || event.key == "d" || event.key == "D") && direction !== "left") {
        direction = "right"
    }
})





