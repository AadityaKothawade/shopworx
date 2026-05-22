/* eslint-disable */
/*
 dashboardLoader.js
 @author: kiran@entrib.com and gdgupte@entrib.com
 Use this as API to interact with ShopWorx Dashboard Loader - Android App
*/

//Set Dashboards - saved in preferences
function setDashboards(url1, dur1, url2, dur2, url3, dur3) {
    Dashboard.setDashboards(url1, dur1, url2, dur2, url3, dur3);
    Dashboard.goFullScreen();
}

function getDashboards() {
    return Dashboard.getDashboards();
}
//Change Dashboard url - use this in case of single dashboard mode. Also restarts the dashboard
function changeUrl(url) {
    Dashboard.changeUrl(url);
}

//Load default Welcome Page - also restarts the dashboard
function loadWelcomePage() {
    Dashboard.loadWelcomePage();
}

//Load Dashboards and run
function launchDashboards() {
    Dashboard.launchDashboards();
    Dashboard.goFullScreen();
}

//Go FullScreen - in case it is not in full screen mode
function goFullScreenMode() {
    Dashboard.goFullScreen();

}
//Restart Dashboard App
function restartDashboardApp() {
    Dashboard.restartDashboardApp();
}

function playAlarm() {
    Dashboard.playAlarm();
}

function stopAlarm() {
    Dashboard.stopAlarm();
}
//Keep Alive Timer

setInterval(function () {
    try {
        Dashboard.keepAlive(true);
    } catch (e) {
        console.log("Not run through Dashboard loader app.")
    }
}, 4000); //send keep alive every 4 seconds - max. 30 seconds
