// Test script to check Supabase connection and signup
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

console.log('=== Supabase Configuration Test ===');
console.log('SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Missing');
console.log('SUPABASE_ANON_KEY:', supabaseKey ? '✓ Set' : '✗ Missing');

if (!supabaseUrl || !supabaseKey) {
    console.error('\n❌ ERROR: Missing Supabase credentials in .env file');
    console.log('\nPlease add the following to your backend/.env file:');
    console.log('SUPABASE_URL=your_supabase_project_url');
    console.log('SUPABASE_ANON_KEY=your_supabase_anon_key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Test signup
async function testSignup() {
    console.log('\n=== Testing Signup ===');

    const testEmail = `test_${Date.now()}@facevault.ai`;
    const testPassword = 'TestPassword123!';

    try {
        const { data, error } = await supabase.auth.signUp({
            email: testEmail,
            password: testPassword,
            options: {
                data: {
                    full_name: 'Test User',
                    role: 'Branch Manager',
                    branch: 'Chennai - Anna Nagar'
                }
            }
        });

        if (error) {
            console.error('❌ Signup Error:', error.message);
            console.error('Error Details:', error);
        } else {
            console.log('✓ Signup successful!');
            console.log('User ID:', data.user?.id);
            console.log('Email:', data.user?.email);
        }
    } catch (err) {
        console.error('❌ Exception:', err.message);
    }
}

testSignup();
