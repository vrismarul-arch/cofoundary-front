import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api/axios";

// ✅ FETCH
export const fetchCookies = createAsyncThunk(
  "cookies/fetch",
  async () => {
    const res = await API.get("/cookies");
    return res.data.items;
  }
);

// ✅ DELETE  (THIS MUST EXIST)
export const deleteCookieEntry = createAsyncThunk(
  "cookies/delete",
  async (id) => {
    await API.delete(`/cookies/${id}`);
    return id;
  }
);

const cookiesSlice = createSlice({
  name: "cookies",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchCookies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCookies.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCookies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // DELETE
      .addCase(deleteCookieEntry.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item._id !== action.payload
        );
      });
  },
});

export default cookiesSlice.reducer;
