
export class TruckManager {
    constructor(mapInstance, resourceData, financeManager) {
        this.map = mapInstance.map;
        this.resData = resourceData;
        this.finance=financeManager;
    }

    animateCollection(startCoords, targetMarker) {
        const endCoords = targetMarker.getLatLng();
        const hqCoords = L.latLng(startCoords);
        const distance = hqCoords.distanceTo(endCoords);

        // Define a base "velocity" (meters per 20ms frame)
        // Adjust 10 to make the truck overall faster or slower
        const metersPerFrame = 40; 
        const dynamicSpeed = metersPerFrame / distance;

        const pathLine = L.polyline([hqCoords, endCoords], {color: 'blue', dashArray: '5, 10'}).addTo(this.map);
        const truckIcon = L.icon({ iconUrl: 'images/trashAmbulance.png', iconSize: [40, 40] });
        const movingTruck = L.marker(hqCoords, { icon: truckIcon }).addTo(this.map);

        let fraction = 0;
        let direction = 1; // 1 = Going, -1 = Returning
        let isPaused = false;

        const interval = setInterval(() => {
            if (isPaused) return; // Skip logic if we are lingering

            fraction += (dynamicSpeed * direction);

            // --- PHASE 1: REACHED THE MARKER ---
            if (fraction >= 1 && direction === 1) {
                isPaused = true;
                
                // Linger for 3 seconds (3000ms)
                setTimeout(() => {
                    direction = -1; // Change direction to go back
                    isPaused = false;
                    this.map.removeLayer(targetMarker); // Trash is "picked up"

                    const profit = Math.floor(Math.random() * (10 - 5 + 1)) + 5;
                    this.finance.addEntry(profit, "Trash Collection Profit", "gain");
                }, 3000);

            } 
            
            // --- PHASE 2: RETURNED TO OFFICE ---
            else if (fraction <= 0 && direction === -1) {
                clearInterval(interval);
                this.map.removeLayer(movingTruck);
                this.map.removeLayer(pathLine);
                this.resData.availableTruckCounter+=1;

                this.finance.addEntry(-10, "Fuel Expense (Ambulance Dispatch)", "loss");
            } 
            
            // --- MOVEMENT LOGIC ---
            else {
                const lat = hqCoords.lat + (endCoords.lat - hqCoords.lat) * fraction;
                const lng = hqCoords.lng + (endCoords.lng - hqCoords.lng) * fraction;
                movingTruck.setLatLng([lat, lng]);
            }

        }, 20);

    }

}