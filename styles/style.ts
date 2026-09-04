import { StyleSheet } from 'react-native';
export const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#EAF6FF',
    },
  
    header: {
      backgroundColor: '#1479C9',
      paddingTop: 65,
      paddingBottom: 30,
      paddingHorizontal: 24,
      borderBottomLeftRadius: 30,
      borderBottomRightRadius: 30,
    },
  
    logo: {
      color: '#FFFFFF',
      fontSize: 32,
      fontWeight: 'bold',
    },
  
    tagline: {
      color: '#D9F0FF',
      fontSize: 16,
      marginTop: 6,
    },
    languageBox: {
      marginHorizontal: 20,
      marginTop: 18,
      marginBottom: 14,
    },
    
    languageLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#173B57',
      marginBottom: 8,
    },
    
    languageButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    
    languageButton: {
      backgroundColor: '#FFFFFF',
      paddingVertical: 10,
      paddingHorizontal: 24,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: '#D5E5EF',
      minWidth: 100,
      alignItems: 'center',
    },
    
    selectedLanguage: {
      backgroundColor: '#1479C9',
      borderColor: '#1479C9',
    },
    
    languageButtonText: {
      fontSize: 14,
      color: '#555555',
      fontWeight: '600',
    },
    
    selectedLanguageText: {
      color: '#FFFFFF',
    },
  
    searchBox: {
      flexDirection: 'row',
      marginHorizontal: 20,
      marginTop: 0,
      backgroundColor: '#FFFFFF',
      marginBottom:15,
      borderRadius: 16,
      padding: 8,
      elevation: 5,
    },
  
    input: {
      flex: 1,
      paddingHorizontal: 14,
      fontSize: 16,
      color: '#222222',
    },
  
    searchButton: {
      backgroundColor: '#1479C9',
      paddingHorizontal: 18,
      paddingVertical: 13,
      borderRadius: 12,
      justifyContent: 'center',
    },
  
    searchButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
    },
  
    locationButton: {
      marginHorizontal: 20,
      marginTop: 15,
      backgroundColor: '#173B57',
      padding: 15,
      borderRadius: 14,
      alignItems: 'center',
    },
  
    locationButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
  
    locationText: {
      textAlign: 'center',
      marginTop: 10,
      color: '#555555',
      fontSize: 14,
    },
  
    weatherCard: {
      backgroundColor: '#FFFFFF',
      margin: 20,
      padding: 24,
      borderRadius: 24,
      elevation: 4,
    },
  
    locationTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#333333',
    },
  
    temperature: {
      fontSize: 64,
      fontWeight: 'bold',
      color: '#1479C9',
      marginTop: 10,
    },
  
    condition: {
      fontSize: 18,
      color: '#555555',
    },
  
    feelsLike: {
      fontSize: 15,
      color: '#777777',
      marginTop: 20,
    },
  
    detailsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 25,
    },
  
    detail: {
      alignItems: 'center',
    },
  
    detailValue: {
      fontSize: 15,
      fontWeight: 'bold',
      color: '#333333',
    },
  
    detailLabel: {
      fontSize: 12,
      color: '#888888',
      marginTop: 4,
    },
    alertCard: {
    backgroundColor: '#FFF4E5',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD08A',
  },
  alertAdvisory: {
    backgroundColor: '#FFF4E5',
    borderColor: '#FFD08A',
  },
  
  alertWarning: {
    backgroundColor: '#FFF0E0',
    borderColor: '#FF9F43',
  },
  
  alertSevere: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF5C5C',
  },
  alertSeverity: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#C26A00',
    marginBottom: 8,
  },
  
  alertHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#173B57',
    marginBottom: 6,
  },
  
  alertMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: '#444444',
  },
  
    aiCard: {
      backgroundColor: '#173B57',
      marginHorizontal: 20,
      padding: 22,
      borderRadius: 22,
    },
  
    aiTitle: {
      color: '#FFFFFF',
      fontSize: 21,
      fontWeight: 'bold',
    },
  
    aiText: {
      color: '#D9EAF5',
      fontSize: 15,
      lineHeight: 22,
      marginTop: 10,
    },
  
    askButton: {
      backgroundColor: '#FFFFFF',
      padding: 14,
      borderRadius: 12,
      marginTop: 18,
      alignItems: 'center',
    },
    aiInput: {
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 14,
      marginTop: 16,
      fontSize: 15,
      color: '#222222',
      minHeight: 55,
      textAlignVertical: 'top',
    },
    
    answerBox: {
      backgroundColor: '#FFFFFF',
      borderRadius: 14,
      padding: 16,
      marginTop: 16,
    },
    
    answerTitle: {
      color: '#173B57',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    
    answerText: {
      color: '#333333',
      fontSize: 15,
      lineHeight: 22,
    },
  
    askButtonText: {
      color: '#173B57',
      fontWeight: 'bold',
      fontSize: 15,
    },
  
    sectionTitle: {
      fontSize: 21,
      fontWeight: 'bold',
      color: '#173B57',
      marginHorizontal: 20,
      marginTop: 28,
      marginBottom: 12,
    },
  
    forecastScroll: {
      marginBottom: 30,
      paddingLeft:20,
    },
  
    forecastCard: {
      backgroundColor: '#FFFFFF',
      width: 92,
      paddingVertical: 14,
      marginRight: 10,
      alignItems: 'center',
      borderRadius: 16,
      elevation: 2,
    },
  
    forecastTime: {
      fontSize: 12,
      color: '#777777',
    },
  
    forecastIcon: {
      fontSize: 24,
      marginVertical: 8,
    },
  
    forecastTemp: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333333',
    },
    rainChance: {
      fontSize: 11,
      color: '#1479C9',
      fontWeight: '600',
      marginTop: 5,
    },
    graphCard: {
      backgroundColor: '#FFFFFF',
      marginHorizontal: 20,
      marginTop: 10,
      marginBottom: 10,
      padding: 18,
      borderRadius: 20,
      elevation: 3,
    },
    
    graphTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#173B57',
    },
    
    graphSubtitle: {
      fontSize: 12,
      color: '#888888',
      marginTop: 3,
      marginBottom: 8,
    },
  
    sunCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 20,
      marginHorizontal: 20,
      marginTop: 16,
      marginBottom: 5,
      padding: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      elevation: 3,
    },
    
    sunItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    
    sunIcon: {
      fontSize: 28,
      marginRight: 10,
    },
    
    sunLabel: {
      fontSize: 12,
      color: '#888888',
      marginBottom: 2,
    },
    
    sunTime: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#173B57',
    },
    
    sunDivider: {
      width: 1,
      height: 42,
      backgroundColor: '#DDDDDD',
    },
    dailyContainer: {
      marginHorizontal: 20,
      marginBottom: 30,
    },
    
    dailyCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 15,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
      elevation: 2,
    },
    
    dayText: {
      width: 40,
      fontSize: 15,
      fontWeight: 'bold',
      color: '#333333',
    },
    
    dailyIcon: {
      fontSize: 27,
      width: 42,
    },
    
    conditionBox: {
      flex: 1,
      marginLeft: 5,
    },
    
    dailyCondition: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#333333',
    },
    
    dailySubtext: {
      fontSize: 10,
      color: '#999999',
      marginTop: 3,
    },
    dailyRain: {
      fontSize: 11,
      color: '#1479C9',
      fontWeight: '600',
      marginTop: 4,
    },
    
    temperatureBox: {
      alignItems: 'center',
      width: 42,
    },
    
    dailyHigh: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#1479C9',
    },
    
    dailyLow: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#777777',
    },
    
    highLabel: {
      fontSize: 9,
      color: '#999999',
    },
    
    lowLabel: {
      fontSize: 9,
      color: '#999999',
    },
  });