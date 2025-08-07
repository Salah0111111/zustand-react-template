export const setHtmlFontSize = () => {
    let htmlWidth = document.documentElement.clientWidth || document.body.clientWidth;
    if (htmlWidth > 768) {
        document.documentElement.style.fontSize = 100 / 1920 + "vw";
    } else {
        document.documentElement.style.fontSize = 100 / 375 + "vw";
    }
};
setHtmlFontSize();
window.addEventListener("resize", setHtmlFontSize);