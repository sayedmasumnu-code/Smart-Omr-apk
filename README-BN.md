# Smart OMR Checker v0.7
- আপনার পাঠানো পূরণকৃত OMR নমুনার দুইটি ১৫-প্রশ্ন ব্লক ও চারটি bubble column ধরে template calibration করা হয়েছে।
- কালো ভরাট বৃত্ত শনাক্ত করে; একাধিক কালো ভরাট থাকলে সতর্ক করে; অন্যথায় ফাঁকা ধরে। সন্দেহজনক নামে আলাদা অবস্থা নেই।
- Answer Key localStorage-এ সংরক্ষণ, উত্তর হাতে সংশোধন, নম্বর হিসাব, CSV export।
- GitHub Pages update: ZIP Extract করে `index.html`, `app.js`, `sw.js`, `style.css`, `manifest.webmanifest` আপলোড/পুরোনো ফাইল replace করুন; Commit changes দিন।
- Crop-এ দুই উত্তর-গ্রিড, উপরের “উত্তর” শিরোনাম ও নিচের ৩০ নম্বরের শেষ সারি, বাম question-number strip-সহ রাখতে হবে। ডানদিকের শেষ bubble বাদ পড়লে স্ক্যান ভুল হবে।
- এটি আপনার নমুনা শিটের নির্দিষ্ট অবস্থান ধরে কাজ করে; perspective correction নেই। ছবি খুব ঝাপসা, বাঁকা বা কম আলোতে হলে শনাক্তকরণ ভুল হতে পারে।
