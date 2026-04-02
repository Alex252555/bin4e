import { MapManager } from './MapManager.js';
import { MarkerManager } from './MarkerManager.js';
import { TruckManager } from './TruckManager.js';
import { ResourceTracker } from './ResourceTracker.js';
import { FinanceManager } from './FinanceManager.js';

// 1. Setup Map
const myMap = new MapManager('map', [42.7, 23.3], 13);
myMap.addHQ(42.65873, 23.37033);

const finance = new FinanceManager();

const resTracker= new ResourceTracker();

const truckManager = new TruckManager(myMap,resTracker,finance);

// 2. Setup Marker Logic
const markerManager = new MarkerManager(myMap,truckManager,resTracker);

// 3. Handle Clicks
myMap.map.on('click', (e) => {
    markerManager.addTrashMarker(e.latlng.lat, e.latlng.lng);
});

const roleSelector = document.getElementById('roleSelector');

roleSelector.addEventListener('change', (e) => {
    myMap.role = e.target.value; // "user" or "admin"
    console.log("Current Role:", myMap.role);
});

const user = localStorage.getItem('currentUser');
if (user) {
    document.getElementById('sidebar-username').innerText = user;
    // Set your map role based on localStorage.getItem('userRole')
}