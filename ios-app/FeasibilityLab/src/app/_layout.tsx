import {Stack} from 'expo-router';
export default function Layout(){return <Stack screenOptions={{headerStyle:{backgroundColor:'#eaf4ee'},headerTintColor:'#173e42',contentStyle:{backgroundColor:'#fffaf0'}}}><Stack.Screen name="index" options={{headerShown:false,title:'Home'}}/><Stack.Screen name="camera" options={{title:'Face Chaos',headerShown:false}}/></Stack>;}
