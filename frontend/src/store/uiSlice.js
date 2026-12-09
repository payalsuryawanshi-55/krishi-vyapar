import { createSlice } from '@reduxjs/toolkit';

const savedLang = localStorage.getItem('kv_lang') || 'en';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    language: savedLang,
  },
  reducers: {
    toggleLanguage: (state) => {
      state.language = state.language === 'en' ? 'hi' : 'en';
      localStorage.setItem('kv_lang', state.language);
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('kv_lang', state.language);
    },
  },
});

export const { toggleLanguage, setLanguage } = uiSlice.actions;
export default uiSlice.reducer;
