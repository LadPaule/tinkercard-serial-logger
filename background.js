//Todo: Service worker to handle downloads
chrome.runtime.onInstalled.addListener(() => {
    console.log('Vax-Track Serial Logger installed');
});


chrome.action.onClicked.addListener((tab) => {

    console.log('Extension clicked on tab:', tab.url);
});