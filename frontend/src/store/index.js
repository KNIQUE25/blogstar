import { configureStore } from "@reduxjs/toolkit";
import prodReducer from "./prod.js";
import authReducer from "./auth.js";
import userReducer from "./user.js";

const store = configureStore({
    reducer: {
        prod: prodReducer,
        auth: authReducer,
        user: userReducer
    },
    devTools: true
});

export default store;