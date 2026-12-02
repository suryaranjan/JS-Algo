// src/redux/store.ts

import { configureStore } from "@reduxjs/toolkit";
import usersReducer from "./usersSlice";

export const store = configureStore({
  reducer: {
    users: usersReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// src/redux/hooks.ts

import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch =
  useDispatch.withTypes<AppDispatch>();

export const useAppSelector =
  useSelector.withTypes<RootState>();



  // src/redux/usersSlice.ts

import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "./store";

export type User = {
  id: number;
  name: string;
  email: string;
};

type UsersState = {
  items: User[];
  selectedUser: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: UsersState = {
  items: [],
  selectedUser: null,
  status: "idle",
  error: null,
};

export const fetchUsers = createAsyncThunk<
  User[],
  void,
  { rejectValue: string }
>("users/fetchUsers", async (_, thunkApi) => {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/users",
      {
        signal: thunkApi.signal,
      },
    );

    if (!response.ok) {
      return thunkApi.rejectWithValue(
        `Server responded with ${response.status}`,
      );
    }

    return response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return thunkApi.rejectWithValue("Request cancelled");
    }

    return thunkApi.rejectWithValue(
      error instanceof Error
        ? error.message
        : "Unknown network error",
    );
  }
});

const usersSlice = createSlice({
  name: "users",
  initialState,

  reducers: {
    userSelected(state, action: PayloadAction<User>) {
      state.selectedUser = action.payload;
    },

    selectionCleared(state) {
      state.selectedUser = null;
    },
  },

  extraReducers(builder) {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ??
          action.error.message ??
          "Unable to fetch users";
      });
  },
});

export const { userSelected, selectionCleared } =
  usersSlice.actions;

export const selectUsers = (state: RootState) =>
  state.users.items;

export default usersSlice.reducer;



// src/redux/UsersRedux.tsx

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "./hooks";
import {
  fetchUsers,
  selectUsers,
  userSelected,
} from "./usersSlice";

export function UsersRedux() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const status = useAppSelector(
    (state) => state.users.status,
  );
  const error = useAppSelector(
    (state) => state.users.error,
  );

  useEffect(() => {
    if (status !== "idle") return;

    const request = dispatch(fetchUsers());

    return () => {
      request.abort();
    };
  }, [dispatch, status]);

  if (status === "loading") {
    return <p>Loading users...</p>;
  }

  if (status === "failed") {
    return (
      <section>
        <p>{error}</p>
        <button onClick={() => dispatch(fetchUsers())}>
          Retry
        </button>
      </section>
    );
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          <button
            onClick={() => dispatch(userSelected(user))}
          >
            {user.name}
          </button>
        </li>
      ))}
    </ul>
  );
}


// Add the redux provider
import { Provider } from "react-redux";
import { store } from "./redux/store";

<Provider store={store}>
  <App />
</Provider>


/* createAsyncThunk generates three actions:

Plain Text
users/fetchUsers/pending
users/fetchUsers/fulfilled
users/fetchUsers/rejected

Redux Toolkit uses Immer internally, so this is valid:

TypeScript
state.status = "loading";

It looks like mutation, but Immer creates an immutable next state.

For server-heavy applications, mention RTK Query as an alternative to manually writing async thunks, loading flags, caching and invalidation.