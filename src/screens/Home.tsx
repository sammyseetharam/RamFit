import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { View, Text, Alert, ActivityIndicator } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { X } from 'lucide-react-native'; 
import { supabase } from '../lib/supabase';

// Define the shape of our marked dates for the calendar library
interface MarkedDates {
  [date: string]: {
    marked: boolean;
    // customStyles is needed because we are using markingType="custom"
    customStyles?: any;
  };
}

const Home: React.FC = () => {
  const [markedDates, setMarkedDates] = useState<MarkedDates>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkoutDates();
  }, []);

  const fetchWorkoutDates = async () => {
    try {
      // Get the real logged-in user session
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('workout_logs')
        .select('workout_date')
        .eq('user_id', user.id);

      if (error) throw error;

      const dates: MarkedDates = {};
      data.forEach((log: any) => {
        // Formats the date to YYYY-MM-DD which the calendar needs as keys
        const dateStr = log.workout_date; 
        dates[dateStr] = {
          marked: true,
        };
      });
      setMarkedDates(dates);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch workout dates');
    } finally {
      setLoading(false);
    }
  };

  const handleDayPress = (day: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Future move: Navigate to a list of lifts done on this day
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-950">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-slate-400 mt-4 font-medium">Loading your progress...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-950 p-4 pt-12">
      <View className="mb-8">
        <Text className="text-white text-3xl font-bold">RamFit</Text>
        <Text className="text-slate-400 text-sm">Your fitness journey at a glance</Text>
      </View>

      <View className="bg-slate-900 rounded-3xl p-4 border border-slate-800 shadow-xl">
        <Text className="text-white text-lg font-semibold mb-4 ml-2">Workout History</Text>
        
        <Calendar
          theme={{
            backgroundColor: 'transparent',
            calendarBackground: 'transparent',
            textSectionTitleColor: '#94a3b8',
            selectedDayBackgroundColor: '#3b82f6',
            selectedDayTextColor: '#ffffff',
            todayTextColor: '#3b82f6',
            dayTextColor: '#f8fafc',
            textDisabledColor: '#334155',
            arrowColor: '#3b82f6',
            monthTextColor: '#ffffff',
            textDayFontSize: 14,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 12,
          }}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          markingType="custom"
          dayComponent={({ date, state }: any) => {
            if (!date) return null;
            const isMarked = markedDates[date.dateString]?.marked;

            return (
              <View className="w-10 h-10 justify-center items-center">
                {isMarked ? (
                  <View className="bg-blue-600/20 rounded-full p-1 border border-blue-500/50">
                    <X size={18} color="#3b82f6" strokeWidth={3} />
                  </View>
                ) : (
                  <Text
                    className={`text-sm font-medium ${
                      state === 'disabled' ? 'text-slate-700' : 'text-slate-300'
                    } ${state === 'today' ? 'text-blue-500 font-bold' : ''}`}
                  >
                    {date.day}
                  </Text>
                )}
              </View>
            );
          }}
        />
      </View>
      
      {/* Quick stats footer */}
      <View className="mt-8 flex-row justify-between px-2">
        <View>
          <Text className="text-slate-500 text-xs uppercase tracking-widest font-bold">Monthly Sessions</Text>
          <Text className="text-white text-2xl font-black">{Object.keys(markedDates).length}</Text>
        </View>
      </View>
    </View>
  );
};

export default Home;