'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import GameBoard from '@/components/SnakeGame';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center">
          <h1 className="text-3xl font-bold text-white">贪吃蛇游戏</h1>
          <p className="text-green-100 mt-2">使用方向键或WASD控制蛇的移动</p>
        </div>
        <div className="p-6">
          <GameBoard />
        </div>
      </div>
    </div>
  );
}