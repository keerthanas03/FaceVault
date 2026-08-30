import dotenv from 'dotenv';
import { supabase } from '../config/supabase.js';

dotenv.config();

const FACEPP_KEY = process.env.FACEPP_API_KEY?.trim();
const FACEPP_SECRET = process.env.FACEPP_API_SECRET?.trim();
const FACEPP_BASE_URL = 'https://api-us.faceplusplus.com/facepp/v3';

/**
 * Detects faces in an image using Face++
 * Expects { image_base64 } in request body
 */
export const detectFace = async (req, res) => {
    try {
        const { image_base64 } = req.body;
        console.log('--- Face++ Detection Request ---');

        if (!image_base64) {
            console.warn('No image data provided');
            return res.status(400).json({ success: false, message: 'No image data provided' });
        }

        if (!FACEPP_KEY || !FACEPP_SECRET) {
            return res.status(500).json({ success: false, message: 'Face++ API credentials not configured in backend' });
        }

        // Prepare the form data for Face++
        // Face++ requires API Key and Secret in the body for multipart/form-data
        const formData = new FormData();
        console.log('Using API Key starts with:', FACEPP_KEY?.substring(0, 4));
        console.log('Using API Secret starts with:', FACEPP_SECRET?.substring(0, 4));
        console.log('Requesting URL:', `${FACEPP_BASE_URL}/detect`);

        formData.append('api_key', FACEPP_KEY);
        formData.append('api_secret', FACEPP_SECRET);

        const base64Data = image_base64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        console.log('Buffer created, size:', buffer.length);
        const blob = new Blob([buffer], { type: 'image/jpeg' });
        console.log('Blob created, size:', blob.size);

        formData.append('image_file', blob, 'detect_image.jpg');
        formData.append('return_attributes', 'gender,age,smiling,emotion,facequality');
        console.log('Form data appended, starting fetch...');

        const response = await fetch(`${FACEPP_BASE_URL}/detect`, {
            method: 'POST',
            body: formData
        });

        console.log('Fetch completed. Response status:', response.status);
        const data = await response.json();
        console.log('Face++ API Response parsed:', data);

        if (data.error_message) {
            console.error('Face++ Error Message:', data.error_message);
            throw new Error(data.error_message);
        }

        res.status(200).json({
            success: true,
            faces: data.faces,
            image_id: data.image_id,
            request_id: data.request_id
        });
    } catch (error) {
        console.error('Face++ Detection Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Compares two faces to see if they are the same person
 * Expects { face_token1, face_token2 } in request body
 */
export const compareFaces = async (req, res) => {
    try {
        const { face_token1, face_token2 } = req.body;

        if (!face_token1 || !face_token2) {
            return res.status(400).json({ success: false, message: 'Missing face tokens for comparison' });
        }

        const formData = new FormData();
        formData.append('api_key', FACEPP_KEY);
        formData.append('api_secret', FACEPP_SECRET);
        formData.append('face_token1', face_token1);
        formData.append('face_token2', face_token2);

        const response = await fetch(`${FACEPP_BASE_URL}/compare`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.error_message) {
            throw new Error(data.error_message);
        }

        res.status(200).json({
            success: true,
            confidence: data.confidence,
            thresholds: data.thresholds,
            request_id: data.request_id
        });
    } catch (error) {
        console.error('Face++ Comparison Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Compares a face_token against all registered customers to find a match
 * Expects { face_token } in request body
 */
export const identifyFace = async (req, res) => {
    try {
        const { face_token } = req.body;

        if (!face_token) {
            return res.status(400).json({ success: false, message: 'No face token provided for identification' });
        }

        // 1. Get all customers with face tokens from Supabase
        const { data: customers, error: dbError } = await supabase
            .from('customers')
            .select('*')
            .not('face_token', 'is', null);

        if (dbError) throw dbError;

        if (!customers || customers.length === 0) {
            return res.status(200).json({ success: true, match: null, message: 'No registered customers found' });
        }

        // 2. Iterate and compare
        let bestMatch = null;
        let highestConfidence = 0;

        for (const customer of customers) {
            const formData = new FormData();
            formData.append('api_key', FACEPP_KEY);
            formData.append('api_secret', FACEPP_SECRET);
            formData.append('face_token1', face_token);
            formData.append('face_token2', customer.face_token);

            const response = await fetch(`${FACEPP_BASE_URL}/compare`, {
                method: 'POST',
                body: formData
            });

            const compareData = await response.json();

            // Threshold of 80% confidence for a match
            if (compareData.confidence > 80 && compareData.confidence > highestConfidence) {
                highestConfidence = compareData.confidence;
                bestMatch = customer;
            }
        }

        if (bestMatch) {
            // Update Customer Visit Status
            const now = new Date().toISOString();
            await supabase
                .from('customers')
                .update({
                    status: 'In Branch',
                    last_visit: now
                })
                .eq('id', bestMatch.id);

            // Create Arrival Notification
            await supabase
                .from('notifications')
                .insert([{
                    title: 'Customer Arrival',
                    message: `${bestMatch.name} (${bestMatch.segment}) has entered the branch.`,
                    type: bestMatch.segment === 'VIP' || bestMatch.segment === 'HNW' ? 'success' : 'info',
                    recipient: `${bestMatch.branch}:Customer Relationship Officer`
                }]);
        }

        res.status(200).json({
            success: true,
            match: bestMatch,
            confidence: highestConfidence
        });
    } catch (error) {
        console.error('Face++ Identification Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
