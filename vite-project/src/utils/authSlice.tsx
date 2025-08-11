import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  email: string;
  name: string;
  colorProfile: string;
  isAuthenticated: boolean;
  error: string | null;
  resetRequested?: boolean;
}

const initialState: AuthState = {
  email: "",
  name: "",
  colorProfile: "",
  isAuthenticated: false,
  error: null,
  resetRequested: false,
};

// ✅ Запрос на отправку кода сброса пароля
export const requestPasswordReset = createAsyncThunk<
  void,
  { email: string },
  { rejectValue: string }
>(
  "auth/requestPasswordReset",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await fetch("http://localhost:3000/api/settings/request-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.message || "Failed to send reset code";
        return rejectWithValue(message);
      }
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Unknown error");
    }
  }
);

// ✅ Сброс пароля по коду
export const resetPassword = createAsyncThunk<
  void,
  { email: string; code: string; newPassword: string },
  { rejectValue: string }
>(
  "auth/resetPassword",
  async ({ email, code, newPassword }, { rejectWithValue }) => {
    try {
      const response = await fetch("http://localhost:3000/api/settings/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.message || "Failed to change the password";
        return rejectWithValue(message);
      }
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Unknown error");
    }
  }
);

export const signIn = createAsyncThunk<
  AuthState,
  { email: string; password: string },
  { rejectValue: string }
>(
  "auth/signIn",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch("http://localhost:3000/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.message || "Error during login";
        return rejectWithValue(message);
      }

      const data: AuthState = await response.json();
      return { ...data, isAuthenticated: true };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Unknown error");
    }
  }
);

export const signUp = createAsyncThunk<
  AuthState,
  { name: string; email: string; password: string },
  { rejectValue: string }
>(
  "auth/signUp",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch("http://localhost:3000/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.message || "Error during registration";
        return rejectWithValue(message);
      }

      const data: AuthState = await response.json();
      return { ...data, isAuthenticated: true };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Unknown error");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.email = "";
      state.name = "";
      state.colorProfile = "";
      state.isAuthenticated = false;
      state.error = null;
    },
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    clearAuth: (state) => {
      state.email = "";
      state.name = "";
      state.colorProfile = "";
      state.isAuthenticated = false;
      state.error = null;
      state.resetRequested = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signIn.fulfilled, (state, action) => {
        state.email = action.payload.email;
        state.name = action.payload.name;
        state.colorProfile = action.payload.colorProfile;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.error = action.payload || "Failed to login";
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.email = action.payload.email;
        state.name = action.payload.name;
        state.colorProfile = action.payload.colorProfile;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.error = action.payload || "Failed to register";
      })
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.resetRequested = true;
        state.error = null;
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.error = action.payload || "Failed to send reset code";
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.error = null;
        state.resetRequested = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.error = action.payload || "Failed to change the password";
      });


  },
});

export const { logout, setAuthenticated, clearAuth, clearError } = authSlice.actions;
export default authSlice.reducer;
