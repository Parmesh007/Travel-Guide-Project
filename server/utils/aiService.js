const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Google Generative AI with the API key
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

// Only initialize if API key exists
if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    console.log('Google Generative AI initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Google Generative AI:', error);
  }
} else {
  console.warn('GEMINI_API_KEY not found in environment variables. AI features will be disabled.');
}

/**
 * Generate AI-powered descriptions for attractions
 * @param {string} attractionName - Name of the attraction
 * @param {string} attractionType - Type of attraction (temple, museum, etc.)
 * @returns {Promise<string>} - AI-generated description
 */
const generateAttractionDescription = async (attractionName, attractionType) => {
  // Check if the API is configured
  if (!genAI) {
    console.warn('AI service not available. Using fallback description.');
    return `${attractionName} is a beautiful ${attractionType} in Bhubaneswar, Odisha. Visit to experience its unique charm and cultural significance.`;
  }
  
  try {
    const prompt = `Act as a knowledgeable travel guide for Bhubaneswar, Odisha, India. 
    Provide a detailed and engaging description of ${attractionName}, which is a ${attractionType} in Bhubaneswar.
    Include its historical significance, cultural importance, architectural features, and why tourists should visit.
    The description should be informative, engaging, and approximately 200-250 words.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating AI description:', error);
    return `${attractionName} is a notable ${attractionType} in Bhubaneswar. Description will be updated soon.`;
  }
};

/**
 * Generate recommendations based on user preferences
 * @param {Object} preferences - User preferences
 * @returns {Promise<Array>} - AI-generated recommendations
 */
const generateRecommendations = async (preferences) => {
  // Check if the API is configured
  if (!genAI) {
    console.warn('AI service not available. Using empty recommendations.');
    return [];
  }

  try {
    const { interests, duration, travelStyle } = preferences;
    
    const prompt = `Act as a travel recommendation system for Bhubaneswar, Odisha, India.
    Based on the following preferences, suggest 5 attractions or activities that would be most suitable:
    
    Interests: ${interests.join(', ')}
    Duration of stay: ${duration} days
    Travel style: ${travelStyle}
    
    For each recommendation, provide:
    1. Name of the attraction/activity
    2. Brief description (30-40 words)
    3. Why it matches their preferences
    4. Best time to visit
    
    Format the response as a JSON array with objects containing these fields.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    try {
      return JSON.parse(response.text());
    } catch (parseError) {
      console.error('Error parsing AI recommendations:', parseError);
      return [];
    }
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    return [];
  }
};

/**
 * Generate cultural insights about Odisha
 * @param {string} topic - Specific cultural topic
 * @returns {Promise<string>} - AI-generated cultural insight
 */
const generateCulturalInsight = async (topic) => {
  // Check if the API is configured
  if (!genAI) {
    console.warn('AI service not available. Using fallback cultural insight.');
    return `Information about ${topic} in Odisha culture will be available soon.`;
  }

  try {
    const prompt = `Act as a cultural expert on Odisha, India.
    Provide an insightful and educational explanation about ${topic} in Odisha culture.
    Include historical context, significance in modern times, and interesting facts that tourists would appreciate.
    The insight should be approximately 150-200 words and written in an engaging style.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating cultural insight:', error);
    return `Cultural insight about ${topic} is currently unavailable. Please try again later.`;
  }
};

/**
 * Generate a detailed travel itinerary for Odisha
 * @param {Object} planDetails - Travel plan details
 * @returns {Promise<Object>} - AI-generated travel itinerary
 */
const generateTravelItinerary = async (planDetails) => {
  // Check if the API is configured
  if (!genAI) {
    console.warn('AI service not available. Using fallback travel itinerary.');
    return {
      title: `${planDetails.days}-Day Odisha Travel Plan`,
      overview: `A basic travel plan for exploring Odisha over ${planDetails.days} days focusing on ${planDetails.interests.join(', ') || 'popular attractions'}.`,
      days: [
        {
          day: 1,
          title: "Exploring Bhubaneswar",
          description: "Visit key temples and cultural sites in Bhubaneswar.",
          activities: [
            "Visit the ancient Lingaraj Temple, the largest temple in Bhubaneswar",
            "Explore the Udayagiri and Khandagiri Caves with intricate carvings",
            "Tour the Museum of Tribal Arts & Artifacts to learn about local culture",
            "Experience local Odia cuisine at Dalma Restaurant"
          ].concat(planDetails.interests.includes('Food & Cuisine') ? 
            ["Visit the Monks, Caves and Kings food festival for authentic Odia food"] : [])
            .concat(planDetails.interests.includes('Shopping') ? 
            ["Shop at Ekamra Haat for traditional handicrafts and souvenirs"] : [])
            .slice(0, 6)
        },
        {
          day: 2,
          title: "Day Trip to Puri",
          description: "Experience the spiritual and beach atmosphere of Puri.",
          activities: [
            "Morning visit to the sacred Jagannath Temple",
            "Relax at Puri Beach and watch local fishermen with their catches",
            "Try authentic Mahaprasad at Ananda Bazaar within the temple complex",
            "Shop for traditional handicrafts at Puri's local markets"
          ].concat(planDetails.interests.includes('Beaches') ? 
            ["Take a sunrise yoga session on Puri Beach"] : [])
            .concat(planDetails.interests.includes('Photography') ? 
            ["Capture stunning sunset photos at Puri Beach with fishing boats"] : [])
            .slice(0, 6)
        }
      ]
    };
  }

  try {
    const { days, interests = [], startingLocation = "Bhubaneswar", travelStyle = "moderate" } = planDetails;
    
    // Build a more detailed interest section to ensure all selected interests are considered
    let interestsSection = '';
    if (interests.length > 0) {
      interestsSection = `Selected interests (THESE MUST ALL BE REFLECTED IN THE ITINERARY):
${interests.map((interest, index) => `${index + 1}. ${interest}`).join('\n')}

For each interest, ensure there are specific activities that directly relate to it:`;
      interests.forEach(interest => {
        interestsSection += `
- For ${interest}, include at least ${Math.max(1, Math.floor(days/2))} specific activities like:`
        
        if (interest === 'Temples & Heritage') {
          interestsSection += `
  * Famous temples in Odisha (Lingaraj, Jagannath, etc.)
  * Historical sites and monuments
  * Heritage walks`;
        } else if (interest === 'Beaches') {
          interestsSection += `
  * Beach activities at Puri, Chandrabhaga, etc.
  * Beachside dining experiences
  * Water sports if available`;
        } else if (interest === 'Wildlife') {
          interestsSection += `
  * Nandankanan Zoological Park
  * Bird sanctuaries like Chilika Lake
  * Wildlife safaris`;
        } else if (interest === 'Food & Cuisine') {
          interestsSection += `
  * Specific restaurants for authentic Odia cuisine
  * Food markets and street food spots
  * Cooking classes or food tours`;
        } else if (interest === 'Shopping') {
          interestsSection += `
  * Local markets like Ekamra Haat
  * Handicraft villages like Raghurajpur
  * Specific stores for regional specialties`;
        } else if (interest === 'Photography') {
          interestsSection += `
  * Scenic viewpoints for landscape photography
  * Cultural sites with unique photo opportunities
  * Best times for golden hour photography at key locations`;
        } else if (interest === 'Adventure') {
          interestsSection += `
  * Hiking or trekking opportunities
  * Water sports or boating experiences
  * Adventure parks or activities`;
        } else if (interest === 'Arts & Crafts') {
          interestsSection += `
  * Visits to artisan villages
  * Craft workshops or demonstrations
  * Museums featuring traditional crafts`;
        } else if (interest === 'Local Festivals') {
          interestsSection += `
  * Information about seasonal festivals
  * Cultural performances
  * Traditional celebrations`;
        } else if (interest === 'Peaceful Retreats') {
          interestsSection += `
  * Quiet temples or meditation centers
  * Natural settings for relaxation
  * Spa or wellness experiences`;
        }
      });
    }
    
    const prompt = `Act as an expert travel planner for Odisha, India.
Create a detailed day-by-day itinerary for a ${days}-day trip to Odisha.

Additional details:
Starting location: ${startingLocation}
Travel style: ${travelStyle}

${interestsSection || 'Interests: General sightseeing, cultural experiences, historical sites'}

IMPORTANT: The itinerary MUST include activities that cater to ALL the selected interests above. For each day, ensure there are activities that relate to different interests.

The itinerary should include:
1. A title for the overall plan that mentions the main interests
2. A brief overview of the itinerary (50-70 words) that mentions each selected interest
3. Daily breakdown with:
   - Day number
   - Specific title for the day that reflects the main attractions/activities
   - Description of the day's theme or highlights (30-50 words)
   - 4-6 specific activities with actual names of places, attractions, or experiences for that day
   - Include exact names of temples, beaches, restaurants, museums, or other specific locations
   - Include brief details about what makes each place special or what to do there
   - Each activity should clearly indicate which interest category it satisfies
   - Logical travel sequence considering geographic proximity

For days 1-${days}, suggest the most efficient route through key destinations like Bhubaneswar, Puri, Konark, Chilika Lake, and other significant places based on proximity and interest.
Be very specific with place names and attractions - don't use generic placeholders like "Local sightseeing".

Format the response as a JSON object with this structure:
{
  "title": "string",
  "overview": "string",
  "days": [
    {
      "day": number,
      "title": "string",
      "description": "string",
      "activities": ["string", "string", ...] (4-6 specific activities with actual place names)
    }
  ]
}`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    try {
      const parsedResponse = JSON.parse(response.text());
      
      // Ensure each day has proper activity details
      const processedResponse = {
        ...parsedResponse,
        days: parsedResponse.days.map(day => ({
          ...day,
          activities: day.activities.map(activity => 
            // Ensure activities are detailed enough
            activity.length < 20 ? `${activity} - A must-visit attraction in Odisha` : activity
          )
        }))
      };
      
      // Validate that all interests are covered in the activities
      const allActivities = processedResponse.days.flatMap(day => day.activities.join(' ').toLowerCase());
      const missingInterests = interests.filter(interest => 
        !allActivities.includes(interest.toLowerCase().replace('&', 'and'))
      );
      
      // If any interests are missing, modify the first day to include them
      if (missingInterests.length > 0 && processedResponse.days.length > 0) {
        missingInterests.forEach(interest => {
          const defaultActivity = getDefaultActivityForInterest(interest);
          if (processedResponse.days[0].activities.length < 6) {
            processedResponse.days[0].activities.push(defaultActivity);
          } else {
            // Replace the last activity if we already have 6
            processedResponse.days[0].activities[5] = defaultActivity;
          }
        });
      }
      
      return processedResponse;
    } catch (parseError) {
      console.error('Error parsing AI travel itinerary:', parseError);
      return generateFallbackItinerary(days, interests, startingLocation, travelStyle);
    }
  } catch (error) {
    console.error('Error generating AI travel itinerary:', error);
    return generateFallbackItinerary(planDetails.days, planDetails.interests, planDetails.startingLocation, planDetails.travelStyle);
  }
};

// Helper function to get default activities for interests
const getDefaultActivityForInterest = (interest) => {
  switch(interest) {
    case 'Temples & Heritage':
      return "Lingaraj Temple - 11th century Shiva temple with intricate architecture and one of Odisha's most important religious sites";
    case 'Beaches':
      return "Puri Beach - Golden sands along the Bay of Bengal perfect for sunrise viewing and evening relaxation";
    case 'Wildlife':
      return "Nandankanan Zoological Park - Home to white tigers and many endangered species in a natural setting";
    case 'Adventure':
      return "Daringbadi - Known as 'Kashmir of Odisha', offering trekking, camping and adventure activities in the Eastern Ghats";
    case 'Food & Cuisine':
      return "Dalma Restaurant - Sample authentic Odia cuisine including the famous Dalma, Pakhala and seafood specialties";
    case 'Arts & Crafts':
      return "Raghurajpur Artists' Village - Traditional Pattachitra painting village where you can observe artists at work and buy authentic crafts";
    case 'Photography':
      return "Dhauli Peace Pagoda - Beautiful hilltop Buddhist stupa offering panoramic views and excellent photography opportunities";
    case 'Local Festivals':
      return "Rabindra Mandap - Cultural center where you can experience traditional Odissi dance performances and local cultural programs";
    case 'Peaceful Retreats':
      return "Dhauligiri Hills - Peaceful historical site with Shanti Stupa (peace pagoda) offering meditation spaces and calm environment";
    case 'Shopping':
      return "Ekamra Haat - Handicraft market featuring traditional Odishan crafts, textiles, and souvenirs from across the state";
    default:
      return `${interest} Experience - Special activity related to your interest in ${interest}`;
  }
};

// Helper function to generate a fallback itinerary
const generateFallbackItinerary = (days, interests = [], startingLocation = "Bhubaneswar", travelStyle = "moderate") => {
  // Create base locations by day
  const baseLocations = [
    { city: "Bhubaneswar", title: "Bhubaneswar Temple Tour" },
    { city: "Puri", title: "Puri Sacred Journey" },
    { city: "Konark", title: "Konark Sun Temple Exploration" },
    { city: "Chilika Lake", title: "Chilika Lake Nature Experience" },
    { city: "Cuttack", title: "Cuttack Cultural Heritage" }
  ];
  
  // Generate activities for each day based on the location and interests
  return {
    title: `${days}-Day Odisha Journey: ${interests.length > 0 ? interests.join(', ') : 'Cultural Exploration'}`,
    overview: `An exploration of Odisha's top destinations, focusing on ${interests.join(', ') || 'cultural heritage'}.`,
    days: Array.from({ length: Math.min(days, baseLocations.length) }, (_, i) => {
      const location = baseLocations[i];
      
      // Basic activities for the location
      let activities = getBaseActivitiesForLocation(location.city);
      
      // Add interest-specific activities
      interests.forEach(interest => {
        const interestActivity = getLocationSpecificActivityForInterest(location.city, interest);
        if (interestActivity && !activities.includes(interestActivity)) {
          activities.push(interestActivity);
        }
      });
      
      return {
        day: i + 1,
        title: location.title,
        description: `Discover the beauty and culture of ${location.city}, focusing on ${interests.join(' and ') || 'cultural experiences'}.`,
        activities: activities.slice(0, 6) // Limit to 6 activities
      };
    })
  };
};

// Helper function to get base activities for a location
const getBaseActivitiesForLocation = (location) => {
  switch(location) {
    case "Bhubaneswar":
      return [
        "Lingaraj Temple - 11th century Shiva temple with intricate architecture",
        "Mukteshwar Temple - small but exquisitely crafted 10th century temple",
        "Rajarani Temple - known as the 'love temple' with unique sculptures",
        "Dhauligiri Hills - site of Ashoka's famous rock edicts from 260 BCE"
      ];
    case "Puri":
      return [
        "Jagannath Temple - one of the Char Dham pilgrimage sites",
        "Puri Beach - golden sands along the Bay of Bengal",
        "Swargadwar Market - shopping for local handicrafts",
        "Sudarshan Crafts Museum - display of traditional handicrafts"
      ];
    case "Konark":
      return [
        "Sun Temple of Konark - UNESCO site with remarkable chariot design",
        "Marine Drive Beach Road - scenic coastal drive",
        "Konark Archaeological Museum - displays salvaged temple sculptures",
        "Ramachandi Temple - ancient temple dedicated to Goddess Ramachandi"
      ];
    case "Chilika Lake":
      return [
        "Boat tour of Chilika Lake - Asia's largest brackish water lagoon",
        "Kalijai Island - sacred island temple in the middle of the lake",
        "Bird watching at Nalabana Bird Sanctuary - home to migratory birds",
        "Dolphin spotting - see rare Irrawaddy dolphins in their natural habitat"
      ];
    case "Cuttack":
      return [
        "Barabati Fort - historic 14th-century fortress",
        "Cuttack Chandi Temple - ancient temple with silver filigree work",
        "Silver Filigree Workshops - observe master craftsmen creating intricate designs",
        "Netaji Birth Place Museum - dedicated to freedom fighter Subhas Chandra Bose"
      ];
    default:
      return [
        "Local sightseeing - explore the main attractions",
        "Cultural experiences - engage with local traditions",
        "Culinary exploration - taste regional specialties",
        "Historical sites - discover the area's heritage"
      ];
  }
};

// Helper function to get location-specific activities for interests
const getLocationSpecificActivityForInterest = (location, interest) => {
  const activities = {
    "Bhubaneswar": {
      "Temples & Heritage": "ISKCON Temple - modern temple with beautiful architecture and peaceful gardens",
      "Wildlife": "Nandankanan Zoological Park - home to white tigers and many endangered species",
      "Food & Cuisine": "Odisha Hotel - authentic local cuisine featuring the famous Dalma and Pakhala dishes",
      "Shopping": "Ekamra Haat - handicraft market with traditional Odishan crafts and textiles",
      "Photography": "Buddha Jayanti Park - scenic park with great photography opportunities",
      "Adventure": "Urban Climb - indoor rock climbing facility for adventure enthusiasts",
      "Arts & Crafts": "Odisha State Museum - houses excellent collection of traditional arts and crafts",
      "Local Festivals": "Rabindra Mandap - cultural center hosting traditional Odissi dance performances",
      "Peaceful Retreats": "Bindu Sarovara - sacred pond with peaceful surroundings for meditation",
      "Beaches": "Dhauli Peace Pagoda - while not a beach, offers beautiful hilltop views"
    },
    "Puri": {
      "Temples & Heritage": "Lokanath Temple - ancient Shiva temple with spiritual significance",
      "Beaches": "Balighai Beach - secluded beach perfect for peaceful walks away from crowds",
      "Food & Cuisine": "Wildgrass Restaurant - seafood specialties with beach views",
      "Shopping": "Puri Haat - beachside market for handcrafted souvenirs and beachwear",
      "Photography": "Puri Sea Beach Sunrise - capture the breathtaking sunrise over the Bay of Bengal",
      "Adventure": "Water Sports at Puri Beach - parasailing and jet ski opportunities",
      "Arts & Crafts": "Raghurajpur Artists' Village - traditional Pattachitra painting village",
      "Wildlife": "Balukhand Wildlife Sanctuary - coastal woodland with blackbucks and spotted deer",
      "Local Festivals": "Chariot Festival (Rath Yatra) - famous annual festival (if visiting in season)",
      "Peaceful Retreats": "Narendra Tank - historic sacred pond with peaceful surroundings"
    },
    "Konark": {
      "Temples & Heritage": "Maitreya Temple - lesser-known temple with unique architecture",
      "Beaches": "Chandrabhaga Beach - one of Odisha's cleanest and most beautiful beaches",
      "Photography": "Sun Temple at Sunrise - perfect lighting for photography of the UNESCO site",
      "Adventure": "Beach Dune Biking - rent bikes to explore the coastal dunes",
      "Food & Cuisine": "Konark Seafood Restaurant - fresh seafood caught by local fishermen",
      "Arts & Crafts": "Konark Crafts Museum - traditional handicrafts associated with the Sun Temple",
      "Wildlife": "Balukhand-Konark Wildlife Sanctuary - coastal woodland near the temple",
      "Local Festivals": "Konark Dance Festival - annual classical dance festival (December)",
      "Peaceful Retreats": "Meditation Park - quiet park near the temple for relaxation",
      "Shopping": "Konark Market - small market for sun temple replicas and souvenirs"
    },
    "Chilika Lake": {
      "Wildlife": "Dolphin Watching Tour - spot rare Irrawaddy dolphins in their natural habitat",
      "Photography": "Sunrise Boat Tour - capture misty morning views and birds in flight",
      "Adventure": "Kayaking in Chilika - explore the lake's inlets and mangroves",
      "Food & Cuisine": "Fisherman's Wharf Restaurant - fresh seafood caught from the lake",
      "Peaceful Retreats": "Breakfast Island - serene island spot for peaceful relaxation",
      "Beaches": "Rajhans Island - beautiful white sand beach within the lake",
      "Local Festivals": "Chhadakhai Festival - post-harvest seafood festival (if in season)",
      "Arts & Crafts": "Chilika Handicrafts - shop for crafts made by locals living around the lake",
      "Temples & Heritage": "Kalijai Island Temple - sacred island temple in the middle of the lake",
      "Shopping": "Satapada Market - small market for local handicrafts and dried fish products"
    },
    "Cuttack": {
      "Arts & Crafts": "Silver Filigree (Tarakasi) Workshops - observe master craftsmen at work",
      "Shopping": "Cuttack Chandi Bazaar - famous for silver filigree jewelry and crafts",
      "Food & Cuisine": "Cuttack Dahibara Aloodum - try the city's famous street food specialty",
      "Temples & Heritage": "Cuttack Chandi Temple - ancient temple with silver filigree work",
      "Local Festivals": "Bali Yatra Festival - historic trade festival (if visiting in November)",
      "Photography": "Mahanadi River Front - scenic views of the river and Jobra Barrage",
      "Adventure": "Mahanadi Boat Ride - traditional boat rides on the river",
      "Peaceful Retreats": "Deer Park - quiet park with deer spotting and walking paths",
      "Wildlife": "Jobra Anicut - bird watching spot with various waterbirds",
      "Beaches": "Mahanadi Riverside - while not a beach, offers pleasant riverside relaxation"
    }
  };
  
  return activities[location]?.[interest];
};

module.exports = {
  generateAttractionDescription,
  generateRecommendations,
  generateCulturalInsight,
  generateTravelItinerary
}; 