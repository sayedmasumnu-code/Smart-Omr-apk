# Smart OMR Checker v0.6
- আপনার পাঠানো পূরণকৃত OMR নমুনার দুইটি ১৫-প্রশ্ন ব্লক ও চারটি bubble column ধরে template calibration করা হয়েছে।
- কালো/নিরপেক্ষ কালি শনাক্ত করে ভরাট বৃত্ত, একাধিক দাগ, অস্পষ্ট ও ফাঁকা আলাদা করে।
- Answer Key localStorage-এ সংরক্ষণ, উত্তর হাতে সংশোধন, নম্বর হিসাব, CSV export।
- GitHub Pages update: ZIP Extract করে `index.html`, `app.js`, `sw.js`, `style.css`, `manifest.webmanifest` আপলোড/পুরোনো ফাইল replace করুন; Commit changes দিন।
- Crop-এ দুই উত্তর-গ্রিড, উপরের “উত্তর” শিরোনাম ও নিচের ৩০ নম্বরের শেষ সারি, বাম question-number strip-সহ রাখতে হবে। ডানদিকের শেষ bubble বাদ পড়লে স্ক্যান ভুল হবে।
- এটি আপনার একটি নমুনা-শিট অনুযায়ী calibrated পরীক্ষামূলক স্ক্যানার; perspective correction নেই। আলাদা আলো, কোণ বা ফরম্যাটে ভুল হতে পারে। সব স্ক্যান মূল শিটের সঙ্গে যাচাই করুন।
