import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api/axios";

// Fetch Leads
export const fetchLeads = createAsyncThunk(
  "leads/fetchLeads",
  async ({ page, limit }, { rejectWithValue }) => {
    try {
      const res = await API.get(`/api/leads?page=${page}&limit=${limit}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Fetch Error");
    }
  }
);

// Create Lead
export const createLead = createAsyncThunk(
  "leads/createLead",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await API.post("/api/leads/submit-lead", payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Create Error");
    }
  }
);

// Update Lead Status (PATCH FIXED 🚀)
export const updateLeadStatus = createAsyncThunk(
  "leads/updateLeadStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await API.patch(`/api/leads/${id}/status`, { status });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Update Error");
    }
  }
);

const leadsSlice = createSlice({
  name: "leads",
  initialState: {
    items: [],
    meta: null,
    loading: false,
    creating: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      // Fetch Leads
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Lead
      .addCase(createLead.pending, (state) => {
        state.creating = true;
      })
      .addCase(createLead.fulfilled, (state, action) => {
        state.creating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createLead.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload;
      })

      // Update Status
      .addCase(updateLeadStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (item) => item._id === action.payload._id
        );
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(updateLeadStatus.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default leadsSlice.reducer;
