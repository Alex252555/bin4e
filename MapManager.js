export class MapManager {
    constructor(elementId, center, zoom) {
        this.map = L.map(elementId).setView(center, zoom);
        this.role="user"
        this.initTiles();
    }

    initTiles() {
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(this.map);
    }

    addHQ(lat, lng) {
        const hqIcon = L.icon({
            iconUrl: 'images/officebuildingNBG.png',
            iconSize: [76, 76],
            iconAnchor: [38, 76], // Adjusted anchor to bottom-center
            popupAnchor: [0, -70]
        });
        L.marker([lat, lng], { icon: hqIcon }).addTo(this.map)
         .bindPopup("Headquarters");
    }
}