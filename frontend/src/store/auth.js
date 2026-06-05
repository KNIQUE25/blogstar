import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isLoggedIn: false,
    user: null
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        login(state, action) {
            state.isLoggedIn = true;
            if (action.payload) {
                state.user = action.payload;
            }
        },
        logout(state) {
            state.isLoggedIn = false;
            state.user = null;
        },
        setUser(state, action) {
            state.user = action.payload;
            state.isLoggedIn = true;
        },
        updateAvatar(state, action) {
            if (state.user) {
                state.user.userAvatar = action.payload;
            }
        }
    }
});

export const authActions = authSlice.actions;
export default authSlice;