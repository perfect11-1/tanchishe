document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const startButton = document.getElementById('start-btn');
    const pauseButton = document.getElementById('pause-btn');
    const difficultySelect = document.getElementById('difficulty-select');

    // 游戏配置
    const config = {
        gridSize: 20,
        easy: { speed: 150 },
        medium: { speed: 100 },
        hard: { speed: 70 }
    };

    // 游戏状态
    let snake = [];
    let food = {};
    let direction = 'right';
    let nextDirection = 'right';
    let score = 0;
    let gameInterval;
    let isPaused = false;
    let isGameOver = true;

    // 初始化游戏
    function initGame() {
        // 初始化蛇
        snake = [
            { x: 5, y: 10 },
            { x: 4, y: 10 },
            { x: 3, y: 10 }
        ];
        
        // 初始化方向
        direction = 'right';
        nextDirection = 'right';
        
        // 初始化分数
        score = 0;
        scoreElement.textContent = score;
        
        // 生成食物
        generateFood();
        
        // 重置游戏状态
        isPaused = false;
        isGameOver = false;
        
        // 更新按钮状态
        startButton.textContent = '重新开始';
        pauseButton.disabled = false;
        
        // 清除之前的游戏循环
        if (gameInterval) clearInterval(gameInterval);
        
        // 获取当前难度
        const difficulty = difficultySelect.value;
        
        // 开始游戏循环
        gameInterval = setInterval(gameLoop, config[difficulty].speed);
    }

    // 游戏主循环
    function gameLoop() {
        if (isPaused || isGameOver) return;
        
        // 更新蛇的方向
        direction = nextDirection;
        
        // 移动蛇
        moveSnake();
        
        // 检查碰撞
        if (checkCollision()) {
            gameOver();
            return;
        }
        
        // 检查是否吃到食物
        if (snake[0].x === food.x && snake[0].y === food.y) {
            eatFood();
        } else {
            // 如果没有吃到食物，移除蛇尾
            snake.pop();
        }
        
        // 绘制游戏
        drawGame();
    }

    // 移动蛇
    function moveSnake() {
        const head = { ...snake[0] };
        
        // 根据方向移动蛇头
        switch (direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // 添加新的蛇头
        snake.unshift(head);
    }

    // 检查碰撞
    function checkCollision() {
        const head = snake[0];
        
        // 检查是否撞墙
        if (
            head.x < 0 ||
            head.y < 0 ||
            head.x >= canvas.width / config.gridSize ||
            head.y >= canvas.height / config.gridSize
        ) {
            return true;
        }
        
        // 检查是否撞到自己（从第二个身体部分开始检查）
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                return true;
            }
        }
        
        return false;
    }

    // 生成食物
    function generateFood() {
        const gridWidth = canvas.width / config.gridSize;
        const gridHeight = canvas.height / config.gridSize;
        
        // 随机生成食物位置
        let newFood;
        let foodOnSnake;
        
        do {
            foodOnSnake = false;
            newFood = {
                x: Math.floor(Math.random() * gridWidth),
                y: Math.floor(Math.random() * gridHeight)
            };
            
            // 检查食物是否生成在蛇身上
            for (const segment of snake) {
                if (segment.x === newFood.x && segment.y === newFood.y) {
                    foodOnSnake = true;
                    break;
                }
            }
        } while (foodOnSnake);
        
        food = newFood;
    }

    // 吃食物
    function eatFood() {
        // 增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 生成新的食物
        generateFood();
    }

    // 游戏结束
    function gameOver() {
        isGameOver = true;
        pauseButton.disabled = true;
        clearInterval(gameInterval);
        
        // 绘制游戏结束画面
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.font = '18px Arial';
        ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    }

    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制蛇
        snake.forEach((segment, index) => {
            // 蛇头和身体使用不同颜色
            if (index === 0) {
                ctx.fillStyle = '#388E3C'; // 深绿色蛇头
            } else {
                ctx.fillStyle = '#4CAF50'; // 绿色蛇身
            }
            
            ctx.fillRect(
                segment.x * config.gridSize,
                segment.y * config.gridSize,
                config.gridSize,
                config.gridSize
            );
            
            // 绘制蛇身体的边框
            ctx.strokeStyle = '#E8F5E9';
            ctx.strokeRect(
                segment.x * config.gridSize,
                segment.y * config.gridSize,
                config.gridSize,
                config.gridSize
            );
        });
        
        // 绘制食物
        ctx.fillStyle = '#F44336'; // 红色食物
        ctx.beginPath();
        ctx.arc(
            food.x * config.gridSize + config.gridSize / 2,
            food.y * config.gridSize + config.gridSize / 2,
            config.gridSize / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    // 暂停/继续游戏
    function togglePause() {
        if (isGameOver) return;
        
        isPaused = !isPaused;
        pauseButton.textContent = isPaused ? '继续' : '暂停';
        
        if (isPaused) {
            // 绘制暂停提示
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = 'white';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
        } else {
            // 继续游戏时重新绘制
            drawGame();
        }
    }

    // 键盘控制
    function handleKeydown(e) {
        // 防止方向键滚动页面
        if ([37, 38, 39, 40, 32].includes(e.keyCode)) {
            e.preventDefault();
        }
        
        // 空格键暂停/继续游戏
        if (e.keyCode === 32) { // 空格键
            if (!isGameOver) togglePause();
            return;
        }
        
        // 如果游戏暂停或结束，不处理方向键
        if (isPaused || isGameOver) return;
        
        // 处理方向键
        switch (e.keyCode) {
            case 38: // 上
                if (direction !== 'down') nextDirection = 'up';
                break;
            case 40: // 下
                if (direction !== 'up') nextDirection = 'down';
                break;
            case 37: // 左
                if (direction !== 'right') nextDirection = 'left';
                break;
            case 39: // 右
                if (direction !== 'left') nextDirection = 'right';
                break;
        }
    }

    // 触摸控制（适用于移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    function handleTouchStart(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }
    
    function handleTouchMove(e) {
        if (isPaused || isGameOver) return;
        
        e.preventDefault();
        
        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 确定滑动方向（水平或垂直）
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && direction !== 'left') {
                nextDirection = 'right';
            } else if (dx < 0 && direction !== 'right') {
                nextDirection = 'left';
            }
        } else {
            // 垂直滑动
            if (dy > 0 && direction !== 'up') {
                nextDirection = 'down';
            } else if (dy < 0 && direction !== 'down') {
                nextDirection = 'up';
            }
        }
        
        // 更新触摸起始点
        touchStartX = touchEndX;
        touchStartY = touchEndY;
    }

    // 难度变化处理
    function handleDifficultyChange() {
        if (!isGameOver) {
            // 如果游戏正在进行，更新游戏速度
            clearInterval(gameInterval);
            const difficulty = difficultySelect.value;
            gameInterval = setInterval(gameLoop, config[difficulty].speed);
        }
    }

    // 事件监听
    startButton.addEventListener('click', initGame);
    pauseButton.addEventListener('click', togglePause);
    difficultySelect.addEventListener('change', handleDifficultyChange);
    document.addEventListener('keydown', handleKeydown);
    canvas.addEventListener('touchstart', handleTouchStart, false);
    canvas.addEventListener('touchmove', handleTouchMove, false);

    // 初始绘制
    drawGame();
    
    // 初始化按钮状态
    pauseButton.disabled = true;
});