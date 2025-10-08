import React, { useState, useContext } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
  Chip,
  Stack,
  Alert,
  IconButton,
  Tooltip
} from '@mui/material';
import { motion } from 'framer-motion';
import axios from 'axios';
import DateRangeIcon from '@mui/icons-material/DateRange';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ScheduleIcon from '@mui/icons-material/Schedule';
import DirectionsIcon from '@mui/icons-material/Directions';
import DownloadIcon from '@mui/icons-material/Download';
import ShareIcon from '@mui/icons-material/Share';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import InfoIcon from '@mui/icons-material/Info';
import { AuthContext } from '../contexts/AuthContext';

const INTERESTS = [
  'Temples & Heritage',
  'Beaches',
  'Wildlife',
  'Adventure',
  'Food & Cuisine',
  'Arts & Crafts',
  'Photography',
  'Local Festivals',
  'Peaceful Retreats',
  'Shopping'
];

const TRAVEL_STYLES = [
  { value: 'relaxed', label: 'Relaxed & Slow-paced' },
  { value: 'moderate', label: 'Moderate & Balanced' },
  { value: 'intensive', label: 'Intensive & Fast-paced' },
  { value: 'luxury', label: 'Luxury & Comfort' },
  { value: 'budget', label: 'Budget & Backpacking' },
  { value: 'family', label: 'Family-friendly' }
];

const LOCATIONS = [
  'Bhubaneswar',
  'Puri',
  'Konark',
  'Cuttack',
  'Rourkela',
  'Sambalpur',
  'Berhampur'
];

const TravelPlannerPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isAuthenticated, user: currentUser } = useContext(AuthContext);
  
  const [days, setDays] = useState(3);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [travelStyle, setTravelStyle] = useState('moderate');
  const [startingLocation, setStartingLocation] = useState('Bhubaneswar');
  
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedDay, setExpandedDay] = useState(null);
  
  const handleInterestToggle = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      if (selectedInterests.length < 5) {
        setSelectedInterests([...selectedInterests, interest]);
      }
    }
  };
  
  const generateItinerary = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('/api/recommendations/itinerary', {
        days,
        interests: selectedInterests,
        startingLocation,
        travelStyle
      });
      
      setItinerary(response.data);
      setExpandedDay(1); // Expand the first day by default
    } catch (err) {
      console.error('Error generating itinerary:', err);
      setError('Failed to generate travel itinerary. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  const toggleDayExpansion = (day) => {
    if (expandedDay === day) {
      setExpandedDay(null);
    } else {
      setExpandedDay(day);
    }
  };
  
  const handleSaveItinerary = async () => {
    if (!isAuthenticated) {
      alert('Please login to save itineraries');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/itinerary/save', {
        title: itinerary.title,
        overview: itinerary.overview,
        days: itinerary.days,
        preferences: {
          days,
          interests: selectedInterests,
          startingLocation,
          travelStyle
        },
        userId: currentUser._id // Make sure this matches your user object structure
      });

      if (response.status === 201) {
        alert('Itinerary saved successfully!');
      } else {
        throw new Error('Failed to save itinerary');
      }
    } catch (error) {
      console.error('Error saving itinerary:', error);
      alert(error.response?.data?.error || 'Failed to save itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleShare = () => {
    // Future feature for sharing itinerary
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };
  
  const handleDownloadPDF = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/itinerary/download-pdf', {
        itinerary,
        preferences: {
          days,
          interests: selectedInterests,
          startingLocation,
          travelStyle
        }
      }, {
        responseType: 'blob',
        timeout: 30000 // 30 second timeout
      });

      // Create a blob from the PDF data
      const blob = new Blob([response.data], { type: 'application/pdf' });
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = url;
      link.download = `${itinerary.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      
      // Append link to body, click it, and remove it
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: 'spring',
        stiffness: 100
      }
    }
  };
  
  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: 'spring',
        stiffness: 100,
        delay: 0.2
      }
    }
  };
  
  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography 
          variant="h2" 
          component="h1" 
          sx={{ 
            textAlign: 'center', 
            mb: 2, 
            fontSize: { xs: '2.5rem', md: '3.5rem' },
            fontWeight: 700,
            background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)',
            backgroundClip: 'text',
            textFillColor: 'transparent',
          }}
        >
          AI Travel Planner
        </Typography>
        
        <Typography 
          variant="h6" 
          component="h2" 
          sx={{ 
            textAlign: 'center', 
            mb: 5,
            color: 'text.secondary'
          }}
        >
          Plan your perfect Odisha journey with our AI-powered itinerary creator
        </Typography>
      </motion.div>

      <Grid container spacing={4}>
        {/* Planner Form Panel */}
        <Grid item xs={12} md={5}>
          <motion.div 
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <Paper 
              elevation={3} 
              sx={{ 
                p: 3, 
                borderRadius: 2,
                height: '100%',
                background: theme.palette.mode === 'dark' 
                  ? 'linear-gradient(135deg, #1e1e2d 0%, #2d2d44 100%)' 
                  : 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)'
              }}
            >
              <Typography variant="h5" component="h3" sx={{ mb: 3, fontWeight: 600 }}>
                Customize Your Journey
              </Typography>
              
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <TextField
                  label="Number of Days"
                  type="number"
                  value={days}
                  onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
                  InputProps={{ inputProps: { min: 1, max: 14 } }}
                  helperText="Plan for 1-14 days"
                />
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Starting Location</InputLabel>
                <Select
                  value={startingLocation}
                  onChange={(e) => setStartingLocation(e.target.value)}
                  label="Starting Location"
                >
                  {LOCATIONS.map((location) => (
                    <MenuItem key={location} value={location}>
                      {location}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Travel Style</InputLabel>
                <Select
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value)}
                  label="Travel Style"
                >
                  {TRAVEL_STYLES.map((style) => (
                    <MenuItem key={style.value} value={style.value}>
                      {style.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Your Interests (select up to 5)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Select multiple interests for a more personalized itinerary. Each selected interest will be included in your travel plan.
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {INTERESTS.map((interest) => (
                    <Chip
                      key={interest}
                      label={interest}
                      clickable
                      color={selectedInterests.includes(interest) ? "primary" : "default"}
                      onClick={() => handleInterestToggle(interest)}
                      sx={{ 
                        mb: 1,
                        transform: selectedInterests.includes(interest) ? 'scale(1.05)' : 'scale(1)',
                        transition: 'transform 0.2s',
                        fontWeight: selectedInterests.includes(interest) ? 600 : 400
                      }}
                    />
                  ))}
                </Stack>
              </Box>
              
              <Button
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                onClick={generateItinerary}
                disabled={loading}
                sx={{ 
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #FF5B5B 30%, #FF7E43 90%)',
                  }
                }}
              >
                {loading ? 'Generating...' : 'Create My Itinerary'}
              </Button>
            </Paper>
          </motion.div>
        </Grid>
        
        {/* Itinerary Display Panel */}
        <Grid item xs={12} md={7}>
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate={itinerary ? "visible" : "hidden"}
          >
            {loading ? (
              <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Skeleton variant="text" height={60} />
                <Skeleton variant="text" height={40} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={100} sx={{ mb: 2 }} />
                
                {[1, 2, 3].map((day) => (
                  <Box key={day} sx={{ mb: 2 }}>
                    <Skeleton variant="text" height={40} />
                    <Skeleton variant="rectangular" height={80} />
                  </Box>
                ))}
              </Paper>
            ) : itinerary ? (
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 3, 
                  borderRadius: 2,
                  position: 'relative',
                  overflow: 'hidden',
                  background: theme.palette.mode === 'dark' 
                    ? 'linear-gradient(135deg, #2d2d44 0%, #1e1e2d 100%)' 
                    : 'linear-gradient(135deg, #ffffff 0%, #f5f7fa 100%)'
                }}
              >
                <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 1 }}>
                  <Tooltip title="Save Itinerary">
                    <IconButton onClick={handleSaveItinerary} disabled={!isAuthenticated}>
                      <FavoriteIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Share">
                    <IconButton onClick={handleShare}>
                      <ShareIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Download PDF">
                    <IconButton onClick={handleDownloadPDF}>
                      <DownloadIcon />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Typography variant="h4" component="h2" sx={{ mb: 1, pr: 12, fontWeight: 600 }}>
                  {itinerary.title}
                </Typography>
                
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  {itinerary.overview}
                </Typography>
                
                <Box 
                  sx={{ 
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row', 
                    gap: 2,
                    mb: 3
                  }}
                >
                  <Chip icon={<DateRangeIcon />} label={`${days} Days`} />
                  <Chip icon={<LocationOnIcon />} label={`Starting: ${startingLocation}`} />
                  <Chip 
                    icon={<DirectionsIcon />} 
                    label={TRAVEL_STYLES.find(s => s.value === travelStyle)?.label || travelStyle} 
                  />
                </Box>
                
                <Divider sx={{ mb: 3 }} />
                
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {itinerary.days.map((day) => (
                    <motion.div 
                      key={day.day}
                      variants={itemVariants}
                    >
                      <Card 
                        sx={{ 
                          mb: 2, 
                          border: expandedDay === day.day ? `2px solid ${theme.palette.primary.main}` : 'none',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            boxShadow: 4
                          }
                        }}
                      >
                        <CardContent 
                          sx={{ 
                            p: 2, 
                            cursor: 'pointer',
                            '&:last-child': { pb: expandedDay === day.day ? 2 : 2 }
                          }} 
                          onClick={() => toggleDayExpansion(day.day)}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
                              Day {day.day}: {day.title.startsWith(`Day ${day.day}`) ? day.title.substring(day.title.indexOf(':') + 1).trim() : day.title}
                            </Typography>
                            <ScheduleIcon color="action" />
                          </Box>
                          
                          {expandedDay === day.day && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic' }}>
                                {day.description}
                              </Typography>
                              
                              <Typography variant="subtitle1" component="h4" sx={{ fontWeight: 600, mb: 1 }}>
                                Activities:
                              </Typography>
                              
                              <List sx={{ bgcolor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.03)', borderRadius: 1, p: 0 }}>
                                {day.activities.map((activity, index) => {
                                  // Split the activity into main place and description if it contains a hyphen
                                  const parts = activity.split(' - ');
                                  const place = parts[0];
                                  const description = parts.length > 1 ? parts.slice(1).join(' - ') : '';
                                  
                                  return (
                                    <ListItem 
                                      key={index}
                                      sx={{ 
                                        p: 2, 
                                        borderBottom: index < day.activities.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                                        '&:hover': {
                                          bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                                        }
                                      }}
                                    >
                                      <Box sx={{ display: 'flex', width: '100%' }}>
                                        <StarIcon 
                                          color="primary" 
                                          fontSize="small" 
                                          sx={{ 
                                            mr: 1.5, 
                                            mt: 0.5,
                                            minWidth: 20 
                                          }} 
                                        />
                                        <Box>
                                          <Typography 
                                            variant="body1" 
                                            sx={{ 
                                              fontWeight: 600,
                                              color: theme.palette.primary.main
                                            }}
                                          >
                                            {place}
                                          </Typography>
                                          {description && (
                                            <Typography 
                                              variant="body2" 
                                              color="text.secondary"
                                              sx={{ mt: 0.5 }}
                                            >
                                              {description}
                                            </Typography>
                                          )}
                                        </Box>
                                      </Box>
                                    </ListItem>
                                  );
                                })}
                              </List>
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
                
                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                    <InfoIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Plan generated by AI - please verify details before travel
                  </Typography>
                  
                  {!isAuthenticated && (
                    <Button 
                      size="small" 
                      variant="outlined"
                      href="/login" 
                    >
                      Login to save itineraries
                    </Button>
                  )}
                </Box>
              </Paper>
            ) : (
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 4, 
                  borderRadius: 2, 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  minHeight: 400,
                  textAlign: 'center',
                  background: theme.palette.mode === 'dark' 
                    ? 'linear-gradient(135deg, #2d2d44 0%, #1e1e2d 100%)' 
                    : 'linear-gradient(135deg, #ffffff 0%, #f5f7fa 100%)'
                }}
              >
                <Box
                  component="img"
                  src="/travel-planner-illustration.svg" 
                  alt="Travel Planning"
                  sx={{ 
                    width: '60%', 
                    maxWidth: 300,
                    mb: 3,
                    opacity: 0.8
                  }}
                />
                <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                  Ready to plan your Odisha adventure?
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Fill in your preferences and hit "Create My Itinerary" to get a personalized day-by-day travel plan.
                </Typography>
              </Paper>
            )}
          </motion.div>
        </Grid>
      </Grid>
    </Container>
  );
};

export default TravelPlannerPage; 