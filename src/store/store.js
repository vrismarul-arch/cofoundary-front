import { configureStore } from "@reduxjs/toolkit";
import leadsReducer from "../features/leadsSlice";
import cookiesReducer from "../features/cookiesSlice"; // ⬅️ NEW

export const store = configureStore({
  reducer: {
    leads: leadsReducer,
    cookies: cookiesReducer, // ⬅️ ADD IN STORE
  },
});
