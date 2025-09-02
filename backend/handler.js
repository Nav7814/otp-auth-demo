'use strict';
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');
const { generateOtp } = require('./utils/otp');

const region = process.env.AWS_REGION || 'us-east-1';
AWS.config.update({ region });

const dynamo = new AWS.DynamoDB.DocumentClient();
const ses = new AWS.SES();

const TABLE = process.env.DYNAMODB_TABLE;
const SENDER = process.env.SES_SENDER_EMAIL;

module.exports.signup = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { email, name } = body;
    if (!email) return { statusCode: 400, body: JSON.stringify({ message: 'email required' }) };

    const item = { email, name: name || '', createdAt: new Date().toISOString(), verified: false };
    await dynamo.put({ TableName: TABLE, Item: item }).promise();
    return { statusCode: 200, body: JSON.stringify({ message: 'user created', email }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ message: 'error', error: err.message }) };
  }
};

module.exports.signin = async (event) => {
  try {
    const { email } = JSON.parse(event.body);
    if (!email) return { statusCode: 400, body: JSON.stringify({ message: 'email required' }) };

    const result = await dynamo.get({ TableName: TABLE, Key: { email } }).promise();
    if (!result.Item) return { statusCode: 404, body: JSON.stringify({ message: 'user not found' }) };

    const otp = generateOtp(6);
    const ttl = Math.floor(Date.now() / 1000) + 5 * 60;
    await dynamo.update({
      TableName: TABLE,
      Key: { email },
      UpdateExpression: 'SET otp = :o, otpTtl = :t',
      ExpressionAttributeValues: { ':o': otp, ':t': ttl }
    }).promise();

    const params = {
      Source: SENDER,
      Destination: { ToAddresses: [email] },
      Message: { Subject: { Data: 'Your OTP Code' }, Body: { Text: { Data: `Your OTP is ${otp}. It expires in 5 minutes.` } } }
    };
    await ses.sendEmail(params).promise();

    return { statusCode: 200, body: JSON.stringify({ message: 'otp sent' }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ message: 'error', error: err.message }) };
  }
};

module.exports.sendOtp = async (event) => {
  return module.exports.signin(event);
};

module.exports.verifyOtp = async (event) => {
  try {
    const { email, otp } = JSON.parse(event.body);
    if (!email || !otp) return { statusCode: 400, body: JSON.stringify({ message: 'email and otp required' }) };

    const res = await dynamo.get({ TableName: TABLE, Key: { email } }).promise();
    const item = res.Item;
    if (!item) return { statusCode: 404, body: JSON.stringify({ message: 'user not found' }) };

    const now = Math.floor(Date.now() / 1000);
    if (!item.otp || !item.otpTtl || now > item.otpTtl) return { statusCode: 400, body: JSON.stringify({ message: 'otp expired or not found' }) };
    if (item.otp !== otp) return { statusCode: 400, body: JSON.stringify({ message: 'invalid otp' }) };

    await dynamo.update({
      TableName: TABLE,
      Key: { email },
      UpdateExpression: 'REMOVE otp, otpTtl SET verified = :v',
      ExpressionAttributeValues: { ':v': true }
    }).promise();

    return { statusCode: 200, body: JSON.stringify({ message: 'verified' }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ message: 'error', error: err.message }) };
  }
};