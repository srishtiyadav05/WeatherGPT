import * as Location from 'expo-location';

export const getLocation = async (
    setLoadingLocation: (loading: boolean) => void,
    setLocation: (location: string | null) => void,
    getWeather: (
      latitude: number,
      longitude: number,
      setWeather: (weather: any) => void
    ) => Promise<void>,
    setWeather: (weather: any) => void
  ) => {
    setLoadingLocation(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setLocation('Location permission denied');
        setLoadingLocation(false);
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({});

      const { latitude, longitude } =
        currentLocation.coords;

      await getWeather(latitude, longitude,setWeather);

      const places = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (places.length > 0) {
        const place = places[0];

        const cityName =
          place.city ||
          place.district ||
          place.subregion ||
          'Unknown location';

        const stateName = place.region || '';

        setLocation(
          `${cityName}${stateName ? ', ' + stateName : ''}`
        );
      }
    } catch (error) {
      console.log('Location error:', error);
      setLocation('Unable to get location');
    }

    setLoadingLocation(false);
  };
  export const searchCity = async (
    city: string,
    setLoadingLocation: (loading: boolean) => void,
    setLocation: (location: string | null) => void,
    getWeather: (
      latitude: number,
      longitude: number,
      setWeather: (weather: any) => void
    ) => Promise<void>,
    setWeather: (weather: any) => void
  ) => {
    if (!city.trim()) {
      return;
    }
  
    setLoadingLocation(true);
  
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );
  
      const data = await response.json();
  
      if (!data.results || data.results.length === 0) {
        setLocation('City not found');
        setLoadingLocation(false);
        return;
      }
  
      const place = data.results[0];
  
      await getWeather(
        place.latitude,
        place.longitude,
        setWeather
      );
  
      setLocation(
        `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}`
      );
    } catch (error) {
      console.log('Search error:', error);
      setLocation('Unable to find weather');
    }
  
    setLoadingLocation(false);
  };