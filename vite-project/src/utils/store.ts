import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../utils/authSlice";
import usersSlice from "../utils/usersSlice";
export const store = configureStore({
  reducer: {
    auth: authSlice, // Добавляем редьюсер постов
    users: usersSlice, // Добавляем редьюсер пользователей
  },
});

// Типы для `useSelector` и `useDispatch`
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
