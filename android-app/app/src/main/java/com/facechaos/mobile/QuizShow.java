package com.facechaos.mobile;

import android.content.Context;
import java.util.*;

/** Spoken multiple-choice quiz banks: one game per category, all hands-free.
    The player says A, B or C - or speaks the full answer. Poll banks (a=-1)
    accept every option so relationship/life questions always earn praise. */
final class QuizShow {
 static final class Quiz {
  final String q; final String[] o; final int a; final String icon;
  Quiz(String q,String a,String b,String c,int answer){this("",q,a,b,c,answer);}
  Quiz(String icon,String q,String a,String b,String c,int answer){this.q=q;this.o=new String[]{a,b,c};this.a=answer;this.icon=icon;}
 }
 private static Quiz q(String question,String a,String b,String c,int answer){return new Quiz(question,a,b,c,answer);}
 private static Quiz q(String icon,String question,String a,String b,String c,int answer){return new Quiz(icon,question,a,b,c,answer);}

 static final Quiz[] HISTORY={
  q("Which ancient civilisation built the pyramids at Giza?","The Egyptians","The Romans","The Greeks",0),
  q("In which year did humans first walk on the Moon?","1959","1969","1979",1),
  q("Which wall divided a European capital until 1989?","The London Wall","The Berlin Wall","The Paris Wall",1),
  q("Who was the first President of the United States?","Thomas Jefferson","Abraham Lincoln","George Washington",2),
  q("Which empire was ruled by Genghis Khan?","The Mongol Empire","The Ottoman Empire","The Persian Empire",0),
  q("The Renaissance began in which country?","Spain","Italy","France",1),
  q("Which ship famously sank on its maiden voyage in 1912?","The Queen Mary","The Lusitania","The Titanic",2),
  q("Who wrote the Declaration of Independence?","George Washington","Thomas Jefferson","Benjamin Franklin",1),
  q("Which ancient wonder stood in Alexandria, Egypt?","A lighthouse","A colossus","A hanging garden",0),
  q("World War II ended in which year?","1943","1945","1947",1),
  q("Cleopatra was the last ruler of which kingdom?","Nubia","Greece","Egypt",2),
  q("Which trade route connected China to the Mediterranean?","The Silk Road","The Spice Trail","The Amber Road",0),
  q("Nelson Mandela became president of which country?","Kenya","Nigeria","South Africa",2),
  q("The Great Wall was built mainly to protect against invasions from which direction?","The south","The north","The sea",1),
  q("Which civilisation gave us the Olympic Games?","Ancient Rome","Ancient Egypt","Ancient Greece",2),
  q("Who was the first woman to fly solo across the Atlantic?","Amelia Earhart","Marie Curie","Harriet Tubman",0),
  q("Which city was once called Constantinople?","Athens","Istanbul","Cairo",1),
  q("The printing press was popularised in Europe by whom?","Leonardo da Vinci","Johannes Gutenberg","Isaac Newton",1),
  q("Which country gifted the Statue of Liberty to the USA?","England","Spain","France",2),
  q("Julius Caesar ruled which empire?","The Roman Empire","The Greek Empire","The Byzantine Empire",0)
 };
 static final Quiz[] PROVERBS={
  q("Complete the proverb: Actions speak louder than...","Words","Thoughts","Promises",0),
  q("Complete the proverb: A stitch in time saves...","Money","Nine","Trouble",1),
  q("Complete the proverb: Don't count your chickens before they...","Grow","Eat","Hatch",2),
  q("Complete the proverb: The early bird catches the...","Worm","Sunrise","Day",0),
  q("Complete the proverb: When in Rome, do as the...","Emperor","Locals","Romans do",2),
  q("Complete the proverb: A picture is worth a thousand...","Words","Dollars","Stories",0),
  q("Complete the proverb: Better late than...","Early","Never","Sorry",1),
  q("Complete the proverb: Every cloud has a silver...","Lining","Edge","Glow",0),
  q("Complete the proverb: Don't put all your eggs in one...","Kitchen","Basket","Box",1),
  q("Complete the proverb: Honesty is the best...","Policy","Choice","Gift",0),
  q("Complete the proverb: Laughter is the best...","Medicine","Exercise","Friend",0),
  q("Complete the proverb: Too many cooks spoil the...","Dinner","Soup","Broth",2),
  q("Complete the proverb: Where there is a will, there is a...","Way","Wish","Win",0),
  q("Complete the proverb: Practice makes...","Progress","Perfect","Sense",1),
  q("Complete the proverb: The grass is always greener on the other...","Field","Garden","Side",2),
  q("Complete the proverb: An apple a day keeps the...","Hunger away","Doctor away","Cold away",1),
  q("Complete the proverb: You can't judge a book by its...","Title","Author","Cover",2),
  q("Complete the proverb: Two heads are better than...","One","None","Four",0),
  q("Complete the proverb: Rome was not built in a...","Week","Day","Year",1),
  q("Complete the proverb: What goes around comes...","Back","Around","Again",1)
 };
 static final Quiz[] SPORT={
  q("How many players does a football team field at kick-off?","9","10","11",2),
  q("How long is a standard football match?","80 minutes","90 minutes","100 minutes",1),
  q("Which country has won the most FIFA World Cups?","Germany","Argentina","Brazil",2),
  q("What is it called when a player scores three goals in one match?","A hat-trick","A triple","A crown",0),
  q("Which colour card sends a football player off the pitch?","Yellow","Red","Blue",1),
  q("The World Cup is held every how many years?","Two","Three","Four",2),
  q("Which tournament is known as 'the Champions League'?","Europe's club cup","The Copa America","The African Nations Cup",0),
  q("In basketball, how many points is a free throw worth?","One","Two","Three",0),
  q("How many rings are on the Olympic flag?","Four","Five","Six",1),
  q("Tennis is played at which famous London venue?","Silverstone","Wembley","Wimbledon",2),
  q("Which sport uses a shuttlecock?","Table tennis","Badminton","Squash",1),
  q("How many players are on a basketball court per team?","Four","Five","Six",1),
  q("What is the maximum break in snooker?","147","155","180",0),
  q("Which country hosted the first modern Olympics in 1896?","Italy","France","Greece",2),
  q("In cricket, what is it called when the batter is out without scoring?","A duck","A goose","A blank",0),
  q("How often are the Olympic Games held?","Every 2 years","Every 4 years","Every 5 years",1),
  q("Which boxer was known as 'The Greatest'?","Mike Tyson","Muhammad Ali","Rocky Marciano",1),
  q("A marathon is approximately how many kilometres?","32","42","52",1),
  q("Which sport is played at the Super Bowl?","Basketball","Baseball","American football",2),
  q("What does VAR stand for in football?","Video Assistant Referee","Virtual Action Replay","Verified Automatic Ruling",0)
 };
 static final Quiz[] HEALTH={
  q("Which vitamin does sunlight help your body make?","Vitamin A","Vitamin C","Vitamin D",2),
  q("A common home remedy for a sore throat is warm water with honey and...","Lemon","Pepper","Salt only",0),
  q("How many glasses of water are commonly suggested per day?","Four","Eight","Twelve",1),
  q("Which food is famous for helping your eyes?","Carrots","Potatoes","Bread",0),
  q("Ginger tea is a traditional home remedy for what?","A broken bone","Nausea","Sunburn",1),
  q("What should you do first for a small burn?","Ice it directly","Rub butter on it","Run cool water over it",2),
  q("Roughly how many hours of sleep do adults need?","4-5","7-9","11-12",1),
  q("Which drink is traditionally used to calm an upset stomach?","Peppermint tea","Black coffee","Cola",0),
  q("Steam inhalation is a common home remedy for what?","A blocked nose","Back pain","A sprained ankle",0),
  q("Which mineral do bananas famously provide?","Iron","Calcium","Potassium",2),
  q("The best first step for a nosebleed is to lean...","Backward","Forward","To the side",1),
  q("Which everyday spice is traditionally added to milk for a cough?","Turmeric","Paprika","Chili",0),
  q("What does SPF on a sunscreen bottle protect against?","Wind","Sunburn","Cold",1),
  q("Apple cider vinegar mixed in water is a folk remedy for what?","Digestion","Hair growth","Ear pain",0),
  q("The RICE method for a sprain stands for rest, ice, compression and...","Exercise","Elevation","Energy",1),
  q("Which tea is famous for helping people relax before sleep?","Green tea","Chamomile","Black tea",1),
  q("Oatmeal baths are a home remedy for what?","Itchy skin","Headaches","Sore muscles",0),
  q("How long should you wash your hands with soap?","5 seconds","20 seconds","2 minutes",1),
  q("Which activity is best described as cardio exercise?","Lifting weights","Brisk walking","Stretching",1),
  q("Salt water gargling is a traditional remedy for what?","A sore throat","A toothache","Hiccups",0)
 };
 static final Quiz[] TECH={
  q("What does 'AI' stand for?","Automated Internet","Artificial Intelligence","Advanced Interface",1),
  q("What does 'www' stand for in a web address?","World Wide Web","Web World Wide","World Web Window",0),
  q("Which company makes the iPhone?","Google","Apple","Samsung",1),
  q("What does a 'chatbot' do?","Repairs phones","Talks with users","Prints documents",1),
  q("What is 'machine learning'?","Teaching computers from data","Fixing machines by hand","A type of keyboard",0),
  q("Which of these is a popular video-sharing app?","Photoshop","Excel","TikTok",2),
  q("What does 'Wi-Fi' let your phone do?","Charge faster","Connect without cables","Make calls only",1),
  q("What is a 'smartphone'?","A phone with apps and internet","A landline phone","A phone for games only",0),
  q("What do people mean by 'the cloud'?","A weather app","Storing data on internet servers","A type of drone",1),
  q("Which company created ChatGPT?","OpenAI","Microsoft","Meta",0),
  q("What is a 'selfie'?","A photo you take of yourself","A small phone","A video call",0),
  q("What does 'viral' mean online?","A computer bug","Content spreading fast","A private message",1),
  q("What does a QR code do?","Plays music","Scans to open information","Locks your phone",1),
  q("What is 'Bluetooth' used for?","Wireless connections","Brighter screens","Longer battery",0),
  q("What is an 'algorithm'?","A type of battery","A step-by-step set of rules","A phone brand",1),
  q("Which of these is NOT a social media app?","Instagram","WhatsApp","Calculator",2),
  q("What does 'GPS' help you do?","Take photos","Find your location","Send emails",1),
  q("What is a 'password' for?","Making calls","Protecting your accounts","Charging faster",1),
  q("What does 'download' mean?","Deleting files","Copying files to your device","Printing files",1),
  q("What is a 'voice assistant'?","Siri, Alexa and friends","A music player","A phone case",0)
 };
 static final Quiz[] CULTURE={
  q("In Japan, it is polite to do what before eating?","Clap twice","Say itadakimasu","Ring a bell",1),
  q("Which country is famous for the Day of the Dead celebration?","Spain","Mexico","Brazil",1),
  q("Sushi comes from which country?","China","Thailand","Japan",2),
  q("Carnival in Rio de Janeiro happens in which country?","Brazil","Portugal","Argentina",0),
  q("The Eid festival celebrates the end of which month?","Ramadan","December","Harvest",0),
  q("Which country is famous for afternoon tea?","Italy","England","Morocco",1),
  q("Diwali, the festival of lights, is celebrated mainly in which country?","India","Japan","Egypt",0),
  q("Which food is a traditional part of a French breakfast?","Tacos","Croissants","Noodles",1),
  q("In many cultures, a wedding ring is worn on which hand?","Left","Right","Either",0),
  q("The Chinese New Year is also called what?","The Lantern Month","The Spring Festival","The Moon Week",1),
  q("Which country invented pizza?","France","Greece","Italy",2),
  q("A 'siesta' is a tradition from which country?","Spain","Japan","Norway",0),
  q("Thanksgiving is celebrated mainly in which country?","Canada and the USA","Australia","India",0),
  q("Which instrument is central to Scottish tradition?","The sitar","The bagpipes","The drum",1),
  q("In which country do people celebrate Hanukkah?","Israel","Brazil","Korea",0),
  q("The tango dance comes from which region?","Spain","Argentina","Egypt",1),
  q("In Ethiopia, coffee is traditionally served in what?","A paper cup","A coffee ceremony","A cold bottle",1),
  q("Which flower is a national symbol of Japan?","The rose","The lotus","The cherry blossom",2),
  q("Ramadan is observed by followers of which religion?","Islam","Hinduism","Buddhism",0),
  q("Kente cloth is a famous textile from which region?","East Asia","West Africa","South America",1)
 };
 static final Quiz[] POLL={
  q("What matters most in a strong relationship?","Trust","Fun","Loyalty",-1),
  q("What is the best way to show someone you care?","Words of kindness","Quality time","Thoughtful gifts",-1),
  q("What makes a first date great?","Good conversation","A fun activity","Great food",-1),
  q("What is the secret to a lasting friendship?","Honesty","Shared interests","Being there",-1),
  q("What is the most attractive quality in a person?","Kindness","Humour","Confidence",-1),
  q("What makes a house feel like home?","The people","The comfort","The memories",-1),
  q("What is the best way to solve an argument?","Talking it out","Taking a break","Listening first",-1),
  q("What matters most in teamwork?","Clear roles","Shared goals","Mutual respect",-1),
  q("What makes a weekend perfect?","Resting","Adventure","Time with loved ones",-1),
  q("What is the best gift to give?","Something useful","Something meaningful","Something fun",-1),
  q("What keeps a family close?","Meals together","Open communication","Shared traditions",-1),
  q("What is the key to happiness?","Gratitude","Purpose","Good company",-1),
  q("What makes a good leader?","Vision","Empathy","Fairness",-1),
  q("What is the best way to learn about someone?","Ask questions","Spend time together","Share a meal",-1),
  q("What makes a celebration memorable?","The people","The food","The music",-1),
  q("What matters most when raising children?","Love","Discipline","Good example",-1)
 };
 static final Quiz[] INTERVIEW={
  q("When asked 'Tell me about yourself', the best answer is...","Your full life story","A short professional summary","Your salary demands",1),
  q("What is the best way to answer 'What is your weakness?'","Claim you have none","Name a real weakness plus how you fix it","Refuse to answer",1),
  q("How early should you arrive for an interview?","30 minutes early","Right on time","10-15 minutes early",2),
  q("When asked 'Why should we hire you?', focus on...","What the company can do for you","How your skills solve their problems","How badly you need the job",1),
  q("What should you do before an interview?","Research the company","Memorise jokes","Practise your autograph",0),
  q("When asked about salary, the best approach is...","Give a researched range","Say any amount","Avoid the topic rudely",0),
  q("What is the STAR method used for?","Rating movies","Answering questions with Situation, Task, Action, Result","Singing practice",1),
  q("What should you wear to most interviews?","Whatever is comfortable","Clean professional clothing","Your loudest outfit",1),
  q("When asked 'Where do you see yourself in five years?', the best answer shows...","You will be their boss","Growth aligned with the role","You plan to retire",1),
  q("After an interview, it is smart to...","Wait by the phone all day","Send a short thank-you note","Call them every hour",1),
  q("If you do not know an answer in an interview, you should...","Make something up","Stay silent","Say so honestly and reason it out",2),
  q("Which question is smart to ask the interviewer?","When do I get paid?","What does success look like in this role?","How many holidays are there?",1),
  q("What does a firm, confident tone say to an interviewer?","You are nervous","You are prepared","You are impatient",1),
  q("Why do interviewers ask about teamwork?","To test your sports knowledge","To see how you work with others","To check your hobbies",1),
  q("What is the best body language in an interview?","Crossed arms","Looking at your phone","Good eye contact and open posture",2),
  q("When asked about a past failure, the best answer includes...","Blaming your old boss","What you learned from it","Denying it happened",1),
  q("What is a common first question in interviews?","Tell me about yourself","What is your star sign?","Pick a number",0),
  q("How should you answer 'Do you have questions for us?'","Always say no","Ask about the team or role","Ask to leave early",1)
 };
 static final Quiz[] SURPRISE={
  q("Which planet is known as the Red Planet?","Venus","Mars","Jupiter",1),
  q("How many days are there in a leap year?","365","366","367",1),
  q("What is the largest ocean on Earth?","The Atlantic","The Indian","The Pacific",2),
  q("How many legs does a spider have?","Six","Eight","Ten",1),
  q("Which animal is known as the King of the Jungle?","The tiger","The lion","The elephant",1),
  q("What is the capital of France?","London","Paris","Rome",1),
  q("Water is made of hydrogen and what else?","Oxygen","Carbon","Nitrogen",0),
  q("How many colours are in a rainbow?","Five","Six","Seven",2),
  q("Which is the fastest land animal?","The lion","The horse","The cheetah",2),
  q("What do bees make?","Milk","Honey","Silk",1),
  q("How many continents are there on Earth?","Five","Six","Seven",2),
  q("Which shape has three sides?","A square","A triangle","A circle",1),
  q("What is the tallest animal in the world?","The elephant","The giraffe","The ostrich",1),
  q("Which season comes after autumn?","Spring","Winter","Summer",1),
  q("What do you call a baby cat?","A puppy","A cub","A kitten",2),
  q("Which fruit keeps its seeds on the outside?","Strawberry","Banana","Apple",0),
  q("How many minutes are in one hour?","Thirty","Sixty","Ninety",1),
  q("Which of these animals can fly?","The penguin","The bat","The ostrich",1),
  q("What is the main ingredient in guacamole?","Tomato","Avocado","Pepper",1),
  q("How many days are there in February in a normal year?","28","29","30",0)
 };

 static final Quiz[] BRAIN={
  q("I speak without a mouth and hear without ears. What am I?","An echo","A shadow","A bell",0),
  q("The more you take, the more you leave behind. What am I?","Footsteps","Time","Breath",0),
  q("What has keys but cannot open a single lock?","A door","A map","A piano",2),
  q("I am always in front of you but cannot be seen. What am I?","The future","The air","Tomorrow",0),
  q("What gets wetter the more it dries?","A sponge","A towel","The rain",1),
  q("What has a head and a tail but no body?","A snake","A comet","A coin",2),
  q("The more you take away from me, the bigger I become. What am I?","A hole","A debt","A shadow",0),
  q("What can you catch but never throw?","A ball","A cold","A fish",1),
  q("If you have me you want to share me; once you share me you lose me. What am I?","Money","Food","A secret",2),
  q("What has one eye but cannot see?","A needle","A storm","A potato",0),
  q("What comes next: 2, 4, 8, 16...?","24","32","20",1),
  q("A farmer has 17 sheep and all but 9 die. How many remain?","8","9","17",1),
  q("Divide 30 by half and add 10. What do you get?","25","40","70",2),
  q("How many months have 28 days?","One","Two","All twelve",2),
  q("What belongs to you but others use it more than you?","Your name","Your money","Your time",0),
  q("What breaks yet never falls, and falls yet never breaks?","Day and night","Ice and rain","Waves and sand",0),
  q("What is always coming but never arrives?","Tomorrow","The weekend","The train",0),
  q("What has many teeth but cannot bite?","A saw","A comb","A zipper",1),
  q("What goes up but never comes down?","A balloon","Smoke","Your age",2),
  q("What is so fragile that saying its name breaks it?","Glass","Silence","A secret",1),
  q("Forward I am heavy, but backward I am not. What am I?","The word ton","A truck","Time",0),
  q("I have cities but no houses, mountains but no trees, water but no fish. What am I?","A map","A dream","A photograph",0),
  q("What can fill a room but takes up no space?","Air","Light","Sound",1),
  q("If there are 3 apples and you take away 2, how many do you have?","1","2","3",1),
  q("You see me once in June, twice in November, never in May. What am I?","The letter E","Rain","The moon",0)
 };
 static final Quiz[] FIRSTAID={
  q("🩹","Someone is bleeding heavily from a cut. What is the first step?","Press firmly on the wound","Give them water","Lift the arm high",0),
  q("🔥","A small burn from hot water. Best first aid?","Put butter on it","Cool it under running water","Cover it tightly",1),
  q("🫁","An adult is choking and cannot speak or cough. First action?","Give them water","Back blows and abdominal thrusts","Make them lie down",1),
  q("🚗","The safest habit before driving is...","Buckle up before starting","Adjust mirrors while moving","Check your phone first",0),
  q("🧯","A small pan fire in the kitchen. Safest move?","Throw water on it","Blow on it hard","Cover it with a lid or use an extinguisher",2),
  q("😵","Someone faints in front of you. What do you do first?","Splash water on their face","Lay them flat and raise their legs","Sit them up quickly",1),
  q("🐝","A bee stings you. Best first step?","Squeeze the sting out","Scratch the area","Scrape the sting off and cool the area",2),
  q("🩸","Nosebleed - what should you do?","Tilt the head back","Lean forward and pinch the soft nose","Lie flat on the floor",1),
  q("⚡","Someone is touching a live wire. First thing to do?","Pull them away by hand","Throw water on them","Switch off the power first",2),
  q("🚿","A chemical splashes into an eye. First aid?","Rub the eye gently","Rinse with clean running water","Close the eye tightly",1),
  q("🧊","A twisted ankle swells up. Best immediate care?","Keep walking it off","A hot compress","Rest, ice, compression, elevation",2),
  q("🍬","A conscious person with low blood sugar should...","Eat or drink something sweet","Take a cold shower","Sleep it off",0),
  q("🦴","You suspect a broken arm. What first?","Straighten the bone","Massage it gently","Immobilise it and get medical help",2),
  q("🌡️","Warning signs of heat stroke include...","Hot dry skin and confusion","Feeling hungry","Cold hands and feet",0),
  q("🛟","Someone is drowning. The safest rescue is...","Jump in right away","Throw something that floats or reach with an object","Wait and watch",1),
  q("🧤","Why wear gloves when giving first aid?","To look professional","To protect against infection","To keep hands warm",1),
  q("🚨","Before helping at an accident scene, first...","Check the scene is safe","Take a photo","Call your friends",0),
  q("🪑","A child is choking but still coughing hard. Best response?","Encourage them to keep coughing","Give water immediately","Start abdominal thrusts",0),
 };
 static final Quiz[] TRAFFIC={
  q("🛑","A red octagon sign means...","Slow down","Stop completely","No entry",1),
  q("🚦","A flashing yellow traffic light means...","Stop and wait","Proceed with caution","Speed up",1),
  q("🚸","A sign showing children walking warns of...","A school zone","A playground","A bus stop",0),
  q("🔻","An upside-down red triangle means...","Yield - give way","Stop","Danger",0),
  q("🚗","The safe following distance is usually...","One second","Two seconds or more","Half a second",1),
  q("⛔","A red circle with a white bar means...","Do not enter","Parking allowed","Roundabout ahead",0),
  q("🅿️","A blue sign with a white P means...","Police ahead","Hospital","Parking area",2),
  q("🔄","At a roundabout, who has priority?","Cars entering","Cars already inside","The fastest car",1),
  q("🚶","A pedestrian on a zebra crossing...","Must wait for cars","Has the right of way","Should run across",1),
  q("📵","Using a handheld phone while driving is...","Safe at red lights","Illegal and dangerous","Fine on highways",1),
  q("🍷","The safest rule about drinking and driving?","One drink is fine","Never drink and drive","Coffee fixes it",1),
  q("🌧️","When it rains heavily, you should...","Drive faster to arrive","Slow down and increase distance","Use high beams",1),
  q("🦺","Seatbelts save lives mainly because they...","Keep you in the seat during a crash","Make you drive slower","Are required by law",0),
  q("🚧","An orange diamond sign usually means...","Road works ahead","Hotel ahead","Parking area",0),
  q("🛣️","On a highway, the far lane is usually for...","Parking","Slow trucks","Overtaking",2),
  q("🔵","Round blue signs usually give...","Warnings","Mandatory instructions","Tourist directions",1),
  q("👀","Before changing lanes you must...","Signal and check mirrors and the blind spot","Speed up first","Honk first",0),
  q("🌙","At night, dip your headlights when...","Following another car","On any empty road","Only in fog",0),
 };
 static final Quiz[] FOOD={
  q("🍎","An apple a day is linked to...","Better digestion and heart health","Bigger muscles","Whiter teeth",0),
  q("🐟","Fatty fish like salmon are rich in...","Vitamin C","Omega-3 for brain and heart","Calcium",1),
  q("🥑","Avocados are famous for...","Healthy fats and potassium","Lots of sugar","Caffeine",0),
  q("🍌","Bananas give quick energy and plenty of...","Iron","Omega-3","Potassium",2),
  q("🥦","Broccoli is packed with...","Vitamins C and K plus fibre","Fat","Caffeine",0),
  q("🍯","Honey is traditionally used to...","Soothe coughs and sore throats","Build bones","Lower fever",0),
  q("🧄","Garlic is known for supporting...","Eyesight","Immunity and heart health","Better sleep",1),
  q("🍊","Oranges are the classic source of...","Vitamin C","Vitamin D","Protein",0),
  q("🥕","Carrots help your eyes because of...","Iron","Beta-carotene","Vitamin B12",1),
  q("🥛","Milk and yoghurt mainly provide...","Calcium for bones","Vitamin C","Fibre",0),
  q("🥜","Nuts like almonds are rich in...","Healthy fats, protein and vitamin E","Water","Vitamin C",0),
  q("🍅","Tomatoes contain lycopene, which supports...","Heart and skin health","Hair growth","Hearing",0),
  q("🫐","Berries are called brain food because of their...","Sugar","Antioxidants","Salt",1),
  q("🍠","Sweet potatoes are rich in...","Beta-carotene and fibre","Caffeine","Trans fats",0),
  q("🥬","Leafy greens like spinach give you...","Iron and folate","Sugar","Saturated fat",0),
  q("🍫","Dark chocolate in moderation is linked to...","Tooth repair","Heart-friendly antioxidants","Dehydration",1),
  q("🫚","Ginger is best known for calming...","Nausea and digestion","Broken bones","Screen headaches",0),
  q("🥚","Eggs are one of the best sources of...","Complete protein","Vitamin C","Water",0),
 };
 static final Quiz[] COMBOS={
  q("🍋","Lemon water in the morning is popular for...","Hydration and vitamin C","Weight gain","Stronger bones",0),
  q("🥗","Adding olive oil to salad helps you...","Absorb fat-soluble vitamins","Digest faster","Stay awake",0),
  q("🍵","Green tea with lemon is loved for a...","Better sleep","Stronger antioxidant effect","Higher caffeine kick",1),
  q("🥛","Turmeric in warm milk (golden milk) is used for...","Joint comfort and better sleep","Quick energy","Cooling drinks",0),
  q("🌶️","A pinch of black pepper with turmeric...","Only makes it hotter","Boosts curcumin absorption","Adds calcium",1),
  q("🍌","Banana with peanut butter is a great combo for...","Energy, protein and potassium","Vitamin C","Hydration",0),
  q("🫐","Yoghurt with berries gives you...","Protein plus antioxidants","Caffeine","Extra salt",0),
  q("🍅","Cooking tomatoes with a little oil increases...","Sugar","Salt","Lycopene absorption",2),
  q("🫚","Ginger and lemon in warm water is a classic for...","Digestion and soothing colds","Muscle growth","Vision",0),
  q("🍚","Beans with rice together make...","A complete protein","A dessert","More fat",0),
  q("🥑","Avocado on wholegrain toast gives you...","Healthy fats and fibre","Vitamin C","Quick sugar",0),
  q("🍯","Honey in warm water is traditionally used to...","Soothe throats and aid digestion","Build muscle","Whiten teeth",0),
  q("🥣","Oats with nuts and fruit make a breakfast for...","Lasting energy and fibre","Less nutrition","More caffeine",0),
  q("🧄","Garlic with honey is a folk remedy for...","Eye health","Immune support","Hair loss",1),
  q("🍎","Apple slices with peanut butter combine...","Fibre, protein and healthy fat","Only sugar","Vitamin D",0),
  q("🥕","Carrot and orange juice together is rich in...","Vitamins A and C","Protein","Iron",0),
 };
 private static final Quiz[][] BANKS={HISTORY,PROVERBS,SPORT,HEALTH,TECH,CULTURE,POLL,INTERVIEW,SURPRISE,BRAIN,FIRSTAID,TRAFFIC,FOOD,COMBOS};
 static String label(int mode){return new String[]{"HISTORY QUEST","PROVERB WISDOM","FOOTBALL & SPORT","HEALTH & REMEDIES","AI & TECH","CULTURE & TRADITIONS","RELATIONSHIP & LIFE","INTERVIEW PREP","SURPRISE MIX","BRAIN CHALLENGE","FIRST AID & SAFETY","TRAFFIC & ROAD SIGNS","FOOD & BENEFITS","SMART FOOD COMBOS"}[mode-15];}
 private static final int[] PRAISE_IDS={R.string.fc_praise1,R.string.fc_praise2,R.string.fc_praise3,R.string.fc_praise4,R.string.fc_praise5,R.string.fc_praise6,R.string.fc_praise7,R.string.fc_praise8};
 /** Translates quiz/flag status and feedback lines, including praise prefixes and heard echoes. */
 static String local(Context c,String s){
  if(s==null)return null;
  for(int i=0;i<MiniGame.PRAISE.length;i++)
   if(s.startsWith(MiniGame.PRAISE[i]+"!"))return c.getString(PRAISE_IDS[i])+s.substring(MiniGame.PRAISE[i].length()).replace("+1 coin",c.getString(R.string.fc_coin));
  if(s.startsWith("Heard: "))return c.getString(R.string.fc_quiz_heard,s.substring(7));
  if(s.startsWith("Try again. Heard: "))return c.getString(R.string.fc_quiz_heard_retry,s.substring(18));
  return AppText.t(c,s);
 }
 static Quiz[] bank(int mode){return BANKS[Math.max(0,Math.min(BANKS.length-1,mode-15))];}

 private final int mode;
 final int[] deck;
 QuizShow(int mode,int seed,int stage){this.mode=mode;Quiz[] items=bank(mode);int size=Math.min(items.length,8+(stage-1)*4);List<Integer> ids=new ArrayList<>();for(int i=0;i<size;i++)ids.add(i);Collections.shuffle(ids,new Random(seed));deck=new int[size];for(int i=0;i<size;i++)deck[i]=ids.get(i);}
 Quiz question(int card){return bank(mode)[deck[Math.floorMod(card,deck.length)]];}
 /** Normalise a spoken answer, then resolve it to option 0/1/2 or -1.
     Accepts the letter, common letter homophones, ordinals, or the option text. */
 static int pick(Quiz item,String spoken){
  String text=FlagQuiz.normalize(spoken);
  for(String prefix:new String[]{"the answer is ","answer is ","answer ","option ","choice ","letter ","i say ","i choose ","i pick "})
   if(text.startsWith(prefix)){text=text.substring(prefix.length());break;}
  int letter=letter(text);
  if(letter>=0)return letter;
  for(int i=0;i<item.o.length;i++)if(text.equals(FlagQuiz.normalize(item.o[i])))return i;
  return -1;
 }
 private static int letter(String text){
  if(text.equals("a")||text.equals("ay")||text.equals("eh")||text.equals("first")||text.equals("the first one"))return 0;
  if(text.equals("b")||text.equals("be")||text.equals("bee")||text.equals("second")||text.equals("the second one"))return 1;
  if(text.equals("c")||text.equals("see")||text.equals("sea")||text.equals("cee")||text.equals("third")||text.equals("the third one"))return 2;
  return -1;
 }
}
