// Radyanı dereceye çevir
const toDegrees = (rad) => rad * 180 / Math.PI;

// Dereceyi radyana çevir
const toRadians = (deg) => deg * Math.PI / 180;

export const calculateQiblaAngle = (latitude, longitude) => {
  const KAABA_LAT = 21.422487;
  const KAABA_LONG = 39.826206;

  const lat1 = toRadians(latitude);
  const long1 = toRadians(longitude);
  const lat2 = toRadians(KAABA_LAT);
  const long2 = toRadians(KAABA_LONG);

  const y = Math.sin(long2 - long1);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(long2 - long1);

  let qiblaAngle = toDegrees(Math.atan2(y, x));
  
  // Açıyı 0-360 aralığına getir
  if (qiblaAngle < 0) {
    qiblaAngle += 360;
  }

  return qiblaAngle;
};

