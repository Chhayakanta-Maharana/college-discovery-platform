// seed-iit-nit.js — Inserts real IIT and NIT data into the database
// Usage: node seed-iit-nit.js

const db = require('./db');
require('dotenv').config();

const iits = [
  { name: 'Indian Institute of Technology Bombay', city: 'Mumbai', state: 'Maharashtra', district: 'Mumbai', established: 1958, fees: 200000, avg_package: 18.5, highest_package: 65.0, stream: 'Engineering', ownership: 'Public', rating: 4.9 },
  { name: 'Indian Institute of Technology Delhi', city: 'New Delhi', state: 'Delhi', district: 'New Delhi', established: 1961, fees: 210000, avg_package: 20.0, highest_package: 70.0, stream: 'Engineering', ownership: 'Public', rating: 4.9 },
  { name: 'Indian Institute of Technology Madras', city: 'Chennai', state: 'Tamil Nadu', district: 'Chennai', established: 1959, fees: 195000, avg_package: 19.2, highest_package: 68.0, stream: 'Engineering', ownership: 'Public', rating: 4.9 },
  { name: 'Indian Institute of Technology Kanpur', city: 'Kanpur', state: 'Uttar Pradesh', district: 'Kanpur', established: 1959, fees: 205000, avg_package: 17.8, highest_package: 62.0, stream: 'Engineering', ownership: 'Public', rating: 4.8 },
  { name: 'Indian Institute of Technology Kharagpur', city: 'Kharagpur', state: 'West Bengal', district: 'Paschim Medinipur', established: 1951, fees: 190000, avg_package: 17.5, highest_package: 60.0, stream: 'Engineering', ownership: 'Public', rating: 4.8 },
  { name: 'Indian Institute of Technology Roorkee', city: 'Roorkee', state: 'Uttarakhand', district: 'Haridwar', established: 1847, fees: 200000, avg_package: 16.8, highest_package: 58.0, stream: 'Engineering', ownership: 'Public', rating: 4.8 },
  { name: 'Indian Institute of Technology Guwahati', city: 'Guwahati', state: 'Assam', district: 'Kamrup', established: 1994, fees: 195000, avg_package: 15.5, highest_package: 55.0, stream: 'Engineering', ownership: 'Public', rating: 4.7 },
  { name: 'Indian Institute of Technology Hyderabad', city: 'Hyderabad', state: 'Telangana', district: 'Sangareddy', established: 2008, fees: 200000, avg_package: 16.0, highest_package: 56.0, stream: 'Engineering', ownership: 'Public', rating: 4.7 },
  { name: 'Indian Institute of Technology Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', district: 'Khurda', established: 2008, fees: 195000, avg_package: 14.5, highest_package: 50.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'Indian Institute of Technology Gandhinagar', city: 'Gandhinagar', state: 'Gujarat', district: 'Gandhinagar', established: 2008, fees: 198000, avg_package: 15.0, highest_package: 52.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'Indian Institute of Technology Jodhpur', city: 'Jodhpur', state: 'Rajasthan', district: 'Jodhpur', established: 2008, fees: 192000, avg_package: 14.0, highest_package: 48.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'Indian Institute of Technology Mandi', city: 'Mandi', state: 'Himachal Pradesh', district: 'Mandi', established: 2009, fees: 190000, avg_package: 13.5, highest_package: 45.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'Indian Institute of Technology Patna', city: 'Patna', state: 'Bihar', district: 'Patna', established: 2008, fees: 188000, avg_package: 13.0, highest_package: 44.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'Indian Institute of Technology Ropar', city: 'Rupnagar', state: 'Punjab', district: 'Rupnagar', established: 2008, fees: 192000, avg_package: 13.2, highest_package: 45.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'Indian Institute of Technology Indore', city: 'Indore', state: 'Madhya Pradesh', district: 'Indore', established: 2009, fees: 195000, avg_package: 14.2, highest_package: 48.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'Indian Institute of Technology Varanasi (BHU)', city: 'Varanasi', state: 'Uttar Pradesh', district: 'Varanasi', established: 1919, fees: 180000, avg_package: 16.0, highest_package: 55.0, stream: 'Engineering', ownership: 'Public', rating: 4.7 },
  { name: 'Indian Institute of Technology Dhanbad (ISM)', city: 'Dhanbad', state: 'Jharkhand', district: 'Dhanbad', established: 1926, fees: 178000, avg_package: 14.5, highest_package: 50.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'Indian Institute of Technology Tirupati', city: 'Tirupati', state: 'Andhra Pradesh', district: 'Tirupati', established: 2015, fees: 190000, avg_package: 12.5, highest_package: 42.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'Indian Institute of Technology Palakkad', city: 'Palakkad', state: 'Kerala', district: 'Palakkad', established: 2015, fees: 190000, avg_package: 12.0, highest_package: 40.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'Indian Institute of Technology Dharwad', city: 'Dharwad', state: 'Karnataka', district: 'Dharwad', established: 2016, fees: 188000, avg_package: 11.5, highest_package: 38.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'Indian Institute of Technology Bhilai', city: 'Raipur', state: 'Chhattisgarh', district: 'Raipur', established: 2016, fees: 186000, avg_package: 11.0, highest_package: 36.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'Indian Institute of Technology Jammu', city: 'Jammu', state: 'Jammu and Kashmir', district: 'Jammu', established: 2016, fees: 185000, avg_package: 11.0, highest_package: 36.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  // IIM (Management)
  { name: 'Indian Institute of Management Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', district: 'Ahmedabad', established: 1961, fees: 2350000, avg_package: 32.0, highest_package: 100.0, stream: 'Management', ownership: 'Public', rating: 4.9 },
  { name: 'Indian Institute of Management Bangalore', city: 'Bengaluru', state: 'Karnataka', district: 'Bengaluru', established: 1973, fees: 2400000, avg_package: 30.0, highest_package: 95.0, stream: 'Management', ownership: 'Public', rating: 4.9 },
  { name: 'Indian Institute of Management Calcutta', city: 'Kolkata', state: 'West Bengal', district: 'Kolkata', established: 1961, fees: 2350000, avg_package: 30.5, highest_package: 90.0, stream: 'Management', ownership: 'Public', rating: 4.8 },
  { name: 'Indian Institute of Management Lucknow', city: 'Lucknow', state: 'Uttar Pradesh', district: 'Lucknow', established: 1984, fees: 1900000, avg_package: 25.0, highest_package: 80.0, stream: 'Management', ownership: 'Public', rating: 4.8 },
  { name: 'Indian Institute of Management Kozhikode', city: 'Kozhikode', state: 'Kerala', district: 'Kozhikode', established: 1996, fees: 1800000, avg_package: 22.0, highest_package: 72.0, stream: 'Management', ownership: 'Public', rating: 4.7 },
  { name: 'Indian Institute of Management Indore', city: 'Indore', state: 'Madhya Pradesh', district: 'Indore', established: 1996, fees: 1750000, avg_package: 23.5, highest_package: 75.0, stream: 'Management', ownership: 'Public', rating: 4.7 },
];

const nits = [
  { name: 'National Institute of Technology Tiruchirappalli', city: 'Tiruchirappalli', state: 'Tamil Nadu', district: 'Tiruchirappalli', established: 1964, fees: 135000, avg_package: 11.5, highest_package: 42.0, stream: 'Engineering', ownership: 'Public', rating: 4.7 },
  { name: 'National Institute of Technology Warangal', city: 'Warangal', state: 'Telangana', district: 'Warangal', established: 1959, fees: 130000, avg_package: 11.0, highest_package: 40.0, stream: 'Engineering', ownership: 'Public', rating: 4.7 },
  { name: 'National Institute of Technology Surathkal', city: 'Surathkal', state: 'Karnataka', district: 'Dakshina Kannada', established: 1960, fees: 132000, avg_package: 10.5, highest_package: 38.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'National Institute of Technology Calicut', city: 'Kozhikode', state: 'Kerala', district: 'Kozhikode', established: 1961, fees: 128000, avg_package: 10.0, highest_package: 36.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'National Institute of Technology Rourkela', city: 'Rourkela', state: 'Odisha', district: 'Sundergarh', established: 1961, fees: 125000, avg_package: 9.8, highest_package: 35.0, stream: 'Engineering', ownership: 'Public', rating: 4.6 },
  { name: 'National Institute of Technology Allahabad', city: 'Prayagraj', state: 'Uttar Pradesh', district: 'Prayagraj', established: 1961, fees: 125000, avg_package: 9.5, highest_package: 34.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'National Institute of Technology Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', district: 'Bhopal', established: 1960, fees: 122000, avg_package: 9.2, highest_package: 33.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'National Institute of Technology Durgapur', city: 'Durgapur', state: 'West Bengal', district: 'Paschim Bardhaman', established: 1960, fees: 120000, avg_package: 9.0, highest_package: 32.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'National Institute of Technology Jaipur', city: 'Jaipur', state: 'Rajasthan', district: 'Jaipur', established: 1963, fees: 122000, avg_package: 9.0, highest_package: 32.0, stream: 'Engineering', ownership: 'Public', rating: 4.5 },
  { name: 'National Institute of Technology Kurukshetra', city: 'Kurukshetra', state: 'Haryana', district: 'Kurukshetra', established: 1963, fees: 120000, avg_package: 8.8, highest_package: 31.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'National Institute of Technology Silchar', city: 'Silchar', state: 'Assam', district: 'Cachar', established: 1967, fees: 115000, avg_package: 8.5, highest_package: 30.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'National Institute of Technology Surat', city: 'Surat', state: 'Gujarat', district: 'Surat', established: 1961, fees: 118000, avg_package: 8.8, highest_package: 31.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'National Institute of Technology Hamirpur', city: 'Hamirpur', state: 'Himachal Pradesh', district: 'Hamirpur', established: 1986, fees: 112000, avg_package: 8.2, highest_package: 29.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'National Institute of Technology Jalandhar', city: 'Jalandhar', state: 'Punjab', district: 'Jalandhar', established: 1987, fees: 115000, avg_package: 8.5, highest_package: 30.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'National Institute of Technology Patna', city: 'Patna', state: 'Bihar', district: 'Patna', established: 1886, fees: 110000, avg_package: 8.0, highest_package: 28.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'National Institute of Technology Raipur', city: 'Raipur', state: 'Chhattisgarh', district: 'Raipur', established: 1956, fees: 112000, avg_package: 8.2, highest_package: 29.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'National Institute of Technology Uttarakhand', city: 'Srinagar', state: 'Uttarakhand', district: 'Pauri Garhwal', established: 2009, fees: 108000, avg_package: 7.8, highest_package: 27.0, stream: 'Engineering', ownership: 'Public', rating: 4.2 },
  { name: 'National Institute of Technology Agartala', city: 'Agartala', state: 'Tripura', district: 'West Tripura', established: 1965, fees: 108000, avg_package: 7.5, highest_package: 26.0, stream: 'Engineering', ownership: 'Public', rating: 4.2 },
  { name: 'National Institute of Technology Manipur', city: 'Imphal', state: 'Manipur', district: 'Imphal West', established: 2010, fees: 105000, avg_package: 7.2, highest_package: 25.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Meghalaya', city: 'Shillong', state: 'Meghalaya', district: 'Ri Bhoi', established: 2010, fees: 105000, avg_package: 7.0, highest_package: 24.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Mizoram', city: 'Aizawl', state: 'Mizoram', district: 'Aizawl', established: 2010, fees: 104000, avg_package: 7.0, highest_package: 24.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Nagaland', city: 'Dimapur', state: 'Nagaland', district: 'Dimapur', established: 2010, fees: 104000, avg_package: 7.0, highest_package: 24.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Puducherry', city: 'Karaikal', state: 'Puducherry', district: 'Karaikal', established: 2010, fees: 106000, avg_package: 7.5, highest_package: 26.0, stream: 'Engineering', ownership: 'Public', rating: 4.2 },
  { name: 'National Institute of Technology Sikkim', city: 'Ravangla', state: 'Sikkim', district: 'South Sikkim', established: 2010, fees: 103000, avg_package: 7.0, highest_package: 24.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Srinagar', city: 'Srinagar', state: 'Jammu and Kashmir', district: 'Srinagar', established: 1960, fees: 110000, avg_package: 8.0, highest_package: 28.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
  { name: 'National Institute of Technology Arunachal Pradesh', city: 'Itanagar', state: 'Arunachal Pradesh', district: 'Papum Pare', established: 2010, fees: 103000, avg_package: 7.0, highest_package: 24.0, stream: 'Engineering', ownership: 'Public', rating: 4.1 },
  { name: 'National Institute of Technology Andhra Pradesh', city: 'Tadepalligudem', state: 'Andhra Pradesh', district: 'West Godavari', established: 2015, fees: 107000, avg_package: 7.8, highest_package: 27.0, stream: 'Engineering', ownership: 'Public', rating: 4.2 },
  { name: 'National Institute of Technology Delhi', city: 'New Delhi', state: 'Delhi', district: 'New Delhi', established: 2010, fees: 118000, avg_package: 9.0, highest_package: 32.0, stream: 'Engineering', ownership: 'Public', rating: 4.4 },
  { name: 'National Institute of Technology Goa', city: 'Farmagudi', state: 'Goa', district: 'North Goa', established: 2010, fees: 112000, avg_package: 8.5, highest_package: 30.0, stream: 'Engineering', ownership: 'Public', rating: 4.3 },
];

const coursesByStream = {
  Engineering: [
    { name: 'B.Tech', branch: 'Computer Science & Engineering', duration: '4 Years' },
    { name: 'B.Tech', branch: 'Electronics & Communication Engineering', duration: '4 Years' },
    { name: 'B.Tech', branch: 'Mechanical Engineering', duration: '4 Years' },
    { name: 'B.Tech', branch: 'Civil Engineering', duration: '4 Years' },
    { name: 'M.Tech', branch: 'Computer Science & Engineering', duration: '2 Years' },
    { name: 'Ph.D', branch: 'Engineering', duration: '3-5 Years' },
  ],
  Management: [
    { name: 'MBA', branch: 'General Management', duration: '2 Years' },
    { name: 'MBA', branch: 'Finance', duration: '2 Years' },
    { name: 'MBA', branch: 'Marketing', duration: '2 Years' },
    { name: 'Ph.D', branch: 'Management', duration: '3-5 Years' },
  ],
};

async function seedPremium() {
  try {
    console.log('Inserting IIT, IIM, and NIT data...');
    const all = [...iits, ...nits];
    let inserted = 0;

    for (const c of all) {
      const location = `${c.city}, ${c.state}`;
      const description = `${c.name} is a premier ${c.ownership.toLowerCase()} institution established in ${c.established}, located in ${location}. It is one of India's top ${c.stream} institutes, known for world-class faculty, research, and excellent placement records with average packages of ₹${c.avg_package} LPA.`;

      // Check if already exists
      const exists = await db.query('SELECT id FROM colleges WHERE name = $1', [c.name]);
      if (exists.rows.length > 0) {
        console.log(`Skipping (already exists): ${c.name}`);
        continue;
      }

      const res = await db.query(
        `INSERT INTO colleges (name, location, state, city, district, pin_code, rating, fees, avg_package, highest_package, description, image_url, website, established, ownership, stream)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
        [
          c.name, location, c.state, c.city, c.district || c.city, '',
          c.rating, c.fees, c.avg_package, c.highest_package,
          description,
          'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
          `https://www.google.com/search?q=${encodeURIComponent(c.name)}`,
          c.established, c.ownership, c.stream,
        ]
      );

      const collegeId = res.rows[0].id;
      const courses = coursesByStream[c.stream] || coursesByStream.Engineering;

      for (const course of courses) {
        await db.query(
          `INSERT INTO courses (college_id, name, branch, duration, fees, avg_package, highest_package) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [collegeId, course.name, course.branch, course.duration, c.fees, c.avg_package, c.highest_package]
        );
      }

      inserted++;
      console.log(`✅ Inserted: ${c.name}`);
    }

    console.log(`\nDone! Inserted ${inserted} premium colleges (IITs, IIMs, NITs).`);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

seedPremium();
