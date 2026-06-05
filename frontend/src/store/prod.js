import { createSlice } from "@reduxjs/toolkit";

// const mode = import meta.env.MODE;
//const initialState = {
   // link: "http://localhost:5000"  // Your backend URL
//};

const prodSlice = createSlice({
    name: "prod",
    initialState:{
        link:config[mode].apiUrl
    },
    reducers: {}
});

export default prodSlice.reducer;