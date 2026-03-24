export class MarkerManager {
    constructor(mapManager, truckManager, resourceData) {
        this.mapManager = mapManager;
        this.truckManager = truckManager;
        this.resData = resourceData;
        this.map = mapManager.map;
        
        // Array of objects: { markers: [], polygon: null }
        this.groups = []; 
        this.proximityLimit = 2000; // 2km to join a group

        this.trashIcon = L.icon({
            iconUrl: 'images/trashMarker.png',
            iconSize: [38, 38],
            iconAnchor: [19, 38]
        });
    }

    addTrashMarker(lat, lng) {
        const clickCoords = L.latLng([lat, lng]);
        
        // 1. Distance check to HQ
        if (L.latLng([42.65873, 23.37033]).distanceTo(clickCoords) > 20000) {
            alert("Too far from HQ!");
            return;
        }

        const marker = L.marker([lat, lng], { icon: this.trashIcon, draggable: true }).addTo(this.map);

        // 2. Find a group to join
        let joinedGroup = null;
        for (let group of this.groups) {
            // Check if click is near any marker in this group
            const isNear = group.markers.some(m => m.getLatLng().distanceTo(clickCoords) < this.proximityLimit);
            if (isNear) {
                joinedGroup = group;
                break;
            }
        }

        if (joinedGroup) {
            joinedGroup.markers.push(marker);
        } else {
            // Create a brand new group
            joinedGroup = { markers: [marker], polygon: null };
            this.groups.push(joinedGroup);
        }

        // 3. Setup Events
        marker.on('dragend', () => this.refreshAllPolygons());
        marker.on('click', () => this.handleAdminClick(marker, joinedGroup));

        this.refreshAllPolygons();
    }

    handleAdminClick(marker, group) {
        if (this.mapManager.role === "admin" && this.resData.availableTruckCounter > 0) {
            this.resData.availableTruckCounter -= 1;
            this.truckManager.animateCollection([42.65873, 23.37033], marker);
            
            // Remove marker from its specific group
            group.markers = group.markers.filter(m => m !== marker);
            
            // If group is empty, remove the group entirely
            if (group.markers.length === 0) {
                this.groups = this.groups.filter(g => g !== group);
            }

            this.refreshAllPolygons();
        }
    }

    refreshAllPolygons() {
    this.groups.forEach(group => {
        if (group.polygon) {
            this.map.removeLayer(group.polygon);
            group.polygon = null;
        }

        if (group.markers.length >= 3) {
            // 1. Convert markers to a Turf.js "points" collection
            const points = turf.featureCollection(
                group.markers.map(m => turf.point([m.getLatLng().lng, m.getLatLng().lat]))
            );

            // 2. Calculate the Convex Hull
            const hull = turf.convex(points);

            if (hull) {
                // 3. Turf returns [lng, lat], Leaflet wants [lat, lng]
                // turf.coordAll(hull) returns the array of points for the polygon
                const hullCoords = turf.coordAll(hull).map(coord => [coord[1], coord[0]]);

                let count = group.markers.length;
                let color = count < 5 ? 'brown' : (count < 10 ? 'darkgreen' : 'red');

                group.polygon = L.polygon(hullCoords, {
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.4
                }).addTo(this.map);
            }
        }
    });
}
}