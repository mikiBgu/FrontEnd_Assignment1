interface ApiConfig {
  baseUrl: string;
  isMongoDB: boolean;
}

let apiConfig: ApiConfig = {
  baseUrl: 'http://localhost:3001',
  isMongoDB: false
};

export const initializeApiConfig = async () => {
  try {
    // Try MongoDB health check first
    const response = await fetch('http://localhost:3001/health');
    if (response.ok) {
      apiConfig = {
        baseUrl: 'http://localhost:3001',
        isMongoDB: true
      };
      console.log('Connected to MongoDB backend');
    }
  } catch (error) {
    // If health check fails, assume JSON server
    apiConfig = {
      baseUrl: 'http://localhost:3001',
      isMongoDB: false
    };
    console.log('Connected to JSON server backend');
  }
};

export const getApiEndpoint = (endpoint: string) => {
  if (apiConfig.isMongoDB) {
    return `${apiConfig.baseUrl}/api/${endpoint}`;
  }
  return `${apiConfig.baseUrl}/${endpoint}`;
}; 