import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

// Тип для пользователя
interface User {
  _id: string;
  name: string;
  colorProfile:string
}

// Тип состояния, в котором хранится массив пользователей
interface UsersState {
  findUsers: User[]; // Массив пользователей
}

const initialState: UsersState = {
  findUsers: [], // Изначально пустой массив
};

// Создание асинхронного действия для поиска пользователей
export const findUsers = createAsyncThunk<User[], { name: string }, { rejectValue: string }>(
  "users/findUsers",
  async ({ name }, { rejectWithValue }) => {
    try {
      const response = await fetch("http://localhost:3000/api/users/getByName", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        throw new Error("Ошибка поиска");
      }

      const data: User[] = await response.json(); // Ожидаем массив пользователей
      return data; // Возвращаем массив пользователей
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Неизвестная ошибка");
    }
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearUsers: (state) => {
      state.findUsers = []; // Очищаем массив пользователей
    },
  },
  extraReducers: (builder) => {
    builder.addCase(findUsers.fulfilled, (state, action) => {
      state.findUsers = action.payload; // Записываем массив пользователей
    });
  },
});

export const { clearUsers } = usersSlice.actions;
export default usersSlice.reducer;
