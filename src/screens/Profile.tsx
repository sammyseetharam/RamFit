import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useColorScheme } from 'nativewind';
import { LogOut, User, Award, Moon, Sun, ChevronRight } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useWorkoutStore } from '../store/useWorkoutStore';

const Profile = () => {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const { workoutHistory, clearHistory } = useWorkoutStore();
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <ScrollView className="flex-1 bg-slate-950 px-6 pt-16">
      {/* Header Section */}
      <View className="items-center mb-10">
        <View className="w-24 h-24 bg-blue-600 rounded-full items-center justify-center mb-4 shadow-lg shadow-blue-500/50">
          <User size={48} color="white" strokeWidth={1.5} />
        </View>
        <Text className="text-white text-2xl font-bold">
          {session?.user?.email?.split('@')[0] || 'Guest Lifter'}
        </Text>
        <Text className="text-slate-400 text-sm">{session?.user?.email || 'Not signed in'}</Text>
      </View>

      {/* Stats Cards */}
      <View className="flex-row justify-between mb-8">
        <View className="bg-slate-900 flex-1 mr-2 p-4 rounded-3xl border border-slate-800 items-center">
          <Award size={24} color="#3b82f6" />
          <Text className="text-white text-xl font-bold mt-1">{workoutHistory.length}</Text>
          <Text className="text-slate-500 text-xs font-bold uppercase tracking-tighter">Total Lifts</Text>
        </View>
        <View className="bg-slate-900 flex-1 ml-2 p-4 rounded-3xl border border-slate-800 items-center">
          <Moon size={24} color="#3b82f6" />
          <Text className="text-white text-xl font-bold mt-1">Pro</Text>
          <Text className="text-slate-500 text-xs font-bold uppercase tracking-tighter">Status</Text>
        </View>
      </View>

      {/* Settings List */}
      <View className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 mb-6">
        <View className="flex-row justify-between items-center p-4 border-b border-slate-800">
          <View className="flex-row items-center">
            {colorScheme === 'dark' ? <Moon size={20} color="#94a3b8" /> : <Sun size={20} color="#94a3b8" />}
            <Text className="text-white ml-3 font-medium">Dark Mode</Text>
          </View>
          <Switch 
            value={colorScheme === 'dark'} 
            onValueChange={toggleColorScheme}
            trackColor={{ false: '#334155', true: '#2563eb' }}
          />
        </View>

        <TouchableOpacity 
          onPress={handleLogout}
          className="flex-row items-center justify-between p-4"
        >
          <View className="flex-row items-center">
            <LogOut size={20} color="#ef4444" />
            <Text className="text-red-500 font-bold ml-3">Sign Out</Text>
          </View>
          <ChevronRight size={20} color="#334155" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={clearHistory} className="items-center mb-10">
        <Text className="text-slate-600 text-xs font-bold uppercase tracking-widest">Clear Local History</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default Profile;