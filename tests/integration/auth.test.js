const request = require('supertest');
const mongoose = require('mongoose');
const {User} = require('../../models/user');

let server;

describe('login', () => {
    beforeAll(async () => {
        process.env.APP_SESSION_SECRET = process.env.APP_SESSION_SECRET || 'test-secret';
        server = require('../../base');
    });

    afterAll(async () => {
        await new Promise(res => server.close(res));
        await mongoose.disconnect();
    });

    beforeEach(async () => {
        await User.deleteMany({});
    });

    afterEach(async () => {
        await User.deleteMany({});
    });

    function genCreds() {
        return {
            email: 'user_example@yahoo.com',
            username: 'user_example',
            password: '12345',
            confirm: '12345'
        };
    }

    it('should fail if the password is wrong -> redirect at /login', async () => {
        const agent = request.agent(server);
        const creds = genCreds();

        // Sending a request to register an user
        await agent.post('/register').type('form').send(creds);

        const res = await agent
            .post('/login')
            .type('form')
            .send({ email: creds.email, password: 'wrong_password' });

        expect(res.headers.location).toMatch(/\/login/i);
    });

    it('should fail if the email is wrong -> redirect at /login', async () => {
        const agent = request.agent(server);
        const creds = genCreds();

        // Sending a request to register an user
        await agent.post('/register').type('form').send(creds);

        const res = await agent
            .post('/login')
            .type('form')
            .send({ email: 'wrong_email@yahoo.com', password: '12345' });

        expect(res.headers.location).toMatch(/\/login/i);
    });

    it('should success if the creds are correct -> redirect at /chat-menu', async () => {
        const agent = request.agent(server);
        const creds = genCreds();

        // Sending a request to register an user
        await agent.post('/register').type('form').send(creds);

        const res = await agent
            .post('/login')
            .type('form')
            .send({ email: creds.email, password: creds.password });

        expect(res.headers.location).toMatch(/\/chat-menu/i);
    });
});