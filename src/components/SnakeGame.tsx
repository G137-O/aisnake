'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// 定义蛇和食物的类型
type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const BOARD_SIZE = 20; // 20x20 的游戏板
const INITIAL_SNAKE: Position[] = [
  { x: 10, y: 10 }, // 蛇头
  { x: 10, y: 11 },
  { x: 10, y: 12 }, // 蛇尾
];
const INITIAL_DIRECTION: Direction = 'UP';
const INITIAL_FOOD: Position = { x: 5, y: 5 };
const GAME_SPEED = 150; // 游戏速度（毫秒）

export default function GameBoard() {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position>(INITIAL_FOOD);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  
  const directionRef = useRef<Direction>(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // 生成新的食物位置
  const generateFood = useCallback((): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };
      // 确保食物不在蛇身上
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    return newFood;
  }, [snake]);

  // 检查碰撞
  const checkCollision = useCallback((head: Position): boolean => {
    // 检查边界碰撞
    if (
      head.x < 0 || 
      head.x >= BOARD_SIZE || 
      head.y < 0 || 
      head.y >= BOARD_SIZE
    ) {
      return true;
    }
    
    // 检查蛇身碰撞
    for (let i = 1; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        return true;
      }
    }
    
    return false;
  }, [snake]);

  // 游戏主循环
  const gameLoop = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = { ...prevSnake[0] }; // 当前蛇头位置
      
      // 根据方向更新蛇头位置
      switch (directionRef.current) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }
      
      // 检查碰撞
      if (checkCollision(head)) {
        setGameOver(true);
        return prevSnake;
      }
      
      const newSnake = [head, ...prevSnake];
      
      // 检查是否吃到食物
      if (head.x === food.x && head.y === food.y) {
        // 吃到食物，生成新食物，增加分数
        setFood(generateFood());
        setScore(prev => prev + 10);
      } else {
        // 没吃到食物，移除蛇尾
        newSnake.pop();
      }
      
      return newSnake;
    });
  }, [food, checkCollision, generateFood, gameOver, isPaused]);

  // 处理键盘事件
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // 防止方向键滚动页面
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
      e.preventDefault();
    }
    
    // 暂停/继续游戏 (空格键)
    if (e.key === ' ') {
      setIsPaused(prev => !prev);
      return;
    }
    
    // 根据按键更新方向
    switch(e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (directionRef.current !== 'DOWN') {
          directionRef.current = 'UP';
          setDirection('UP');
        }
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (directionRef.current !== 'UP') {
          directionRef.current = 'DOWN';
          setDirection('DOWN');
        }
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (directionRef.current !== 'RIGHT') {
          directionRef.current = 'LEFT';
          setDirection('LEFT');
        }
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (directionRef.current !== 'LEFT') {
          directionRef.current = 'RIGHT';
          setDirection('RIGHT');
        }
        break;
    }
  }, []);

  // 初始化游戏
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 游戏循环
  useEffect(() => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    
    if (!gameOver) {
      gameLoopRef.current = setInterval(gameLoop, GAME_SPEED);
    }
    
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameLoop, gameOver]);

  // 重置游戏
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(INITIAL_FOOD);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  // 渲染游戏板
  const renderBoard = () => {
    const board = [];
    
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        const isSnake = snake.some(segment => segment.x === x && segment.y === y);
        const isHead = snake[0].x === x && snake[0].y === y;
        const isFood = food.x === x && food.y === y;
        
        let cellClass = 'w-4 h-4 sm:w-5 sm:h-5 border border-gray-100';
        
        if (isHead) {
          cellClass += ' bg-green-700 rounded-sm'; // 蛇头
        } else if (isSnake) {
          cellClass += ' bg-green-500 rounded-sm'; // 蛇身
        } else if (isFood) {
          cellClass += ' bg-red-500 rounded-full'; // 食物
        } else {
          cellClass += ' bg-gray-50'; // 空白格子
        }
        
        board.push(
          <div
            key={`${x}-${y}`}
            className={cellClass}
          />
        );
      }
    }
    
    return board;
  };

  return (
    <div className="flex flex-col items-center">
      {/* 分数显示 */}
      <div className="flex justify-between w-full mb-4">
        <div className="text-lg font-semibold text-gray-700">
          分数: <span className="text-green-600">{score}</span>
        </div>
        <div className="text-lg font-semibold text-gray-700">
          长度: <span className="text-green-600">{snake.length}</span>
        </div>
      </div>
      
      {/* 游戏板 */}
      <div 
        className="grid gap-0 border-4 border-gray-300 rounded-lg bg-gray-100 p-2 mb-4"
        style={{ 
          gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))`,
          width: 'fit-content'
        }}
      >
        {renderBoard()}
      </div>
      
      {/* 游戏状态和控制按钮 */}
      <div className="flex flex-col items-center w-full">
        {gameOver && (
          <div className="mb-4 text-center">
            <h2 className="text-2xl font-bold text-red-600">游戏结束!</h2>
            <p className="text-gray-700">最终得分: {score}</p>
          </div>
        )}
        
        {isPaused && !gameOver && (
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-yellow-600">暂停中</h2>
          </div>
        )}
        
        <div className="flex gap-3 w-full justify-center">
          <button
            onClick={resetGame}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            重新开始
          </button>
          
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {isPaused ? '继续' : '暂停'}
          </button>
        </div>
        
        {/* 移动端控制按钮 */}
        <div className="mt-6 grid grid-cols-3 gap-2 max-w-[200px]">
          <div></div>
          <button
            onClick={() => {
              if (directionRef.current !== 'DOWN') {
                directionRef.current = 'UP';
                setDirection('UP');
              }
            }}
            className="p-4 bg-gray-200 rounded-lg text-lg font-bold hover:bg-gray-300 active:bg-gray-400"
          >
            ↑
          </button>
          <div></div>
          
          <button
            onClick={() => {
              if (directionRef.current !== 'RIGHT') {
                directionRef.current = 'LEFT';
                setDirection('LEFT');
              }
            }}
            className="p-4 bg-gray-200 rounded-lg text-lg font-bold hover:bg-gray-300 active:bg-gray-400"
          >
            ←
          </button>
          <button
            onClick={() => {
              if (directionRef.current !== 'UP') {
                directionRef.current = 'DOWN';
                setDirection('DOWN');
              }
            }}
            className="p-4 bg-gray-200 rounded-lg text-lg font-bold hover:bg-gray-300 active:bg-gray-400"
          >
            ↓
          </button>
          <button
            onClick={() => {
              if (directionRef.current !== 'LEFT') {
                directionRef.current = 'RIGHT';
                setDirection('RIGHT');
              }
            }}
            className="p-4 bg-gray-200 rounded-lg text-lg font-bold hover:bg-gray-300 active:bg-gray-400"
          >
            →
          </button>
        </div>
        
        <div className="mt-4 text-sm text-gray-500 text-center">
          <p>使用方向键或WASD控制蛇的移动</p>
          <p>空格键暂停/继续游戏</p>
        </div>
      </div>
    </div>
  );
}