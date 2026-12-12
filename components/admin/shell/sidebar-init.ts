export const SIDEBAR_KEY = "admin-sidebar"

/** Runs before paint (in <head>) so a collapsed sidebar doesn't flash open on reload. */
export const SIDEBAR_INIT = `try{if(localStorage.getItem("${SIDEBAR_KEY}")==="collapsed")document.documentElement.dataset.sidebar="collapsed"}catch(e){}`
