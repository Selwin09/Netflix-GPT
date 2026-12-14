import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { movieApi } from "./movieApi";

export const loadCatalog = createAsyncThunk(
  "movies/catalog",
  () => movieApi("catalog"),
  { condition: (_, { getState }) => getState().movies.status !== "loading" },
);

export const loadTrailer = createAsyncThunk(
  "movies/trailer",
  (id) => movieApi("trailers/" + id),
  {
    condition: (id, { getState }) => {
      const trailer = getState().movies.trailers[id];
      return trailer?.status !== "loading" && trailer?.status !== "ready";
    },
  },
);

const moviesSlice = createSlice({
  name: "movies",
  initialState: { rows: [], featured: null, status: "idle", error: null, trailers: {} },
  extraReducers: (builder) => {
    builder
      .addCase(loadCatalog.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadCatalog.fulfilled, (state, action) => {
        state.rows = action.payload.rows;
        state.featured = action.payload.featured ?? null;
        state.status = "ready";
      })
      .addCase(loadCatalog.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      })
      .addCase(loadTrailer.pending, (state, action) => {
        state.trailers[action.meta.arg] = { status: "loading" };
      })
      .addCase(loadTrailer.fulfilled, (state, action) => {
        state.trailers[action.meta.arg] = { status: "ready", key: action.payload.key };
      })
      .addCase(loadTrailer.rejected, (state, action) => {
        state.trailers[action.meta.arg] = { status: "error", error: action.error.message };
      });
  },
});

export default moviesSlice.reducer;
