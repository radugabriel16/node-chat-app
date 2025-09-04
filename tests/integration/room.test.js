const request = require('supertest');
const mongoose = require('mongoose');
const {User} = require('../../models/user');
const {Room} = require('../../models/room');

let server;

describe('create-room', () => {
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
        await Room.deleteMany({});
    });

    afterEach(async () => {
        await User.deleteMany({});
        await Room.deleteMany({});
    });

    const id = new mongoose.Types.ObjectId().toHexString();

    function genCreds() {
        return {
            email: 'user_example@yahoo.com',
            username: 'user_example',
            password: '12345',
            confirm: '12345'
        };
    }

    function getNewRoom(mode) {
        return {
            roomName: mode === 'invalid' ? 'abcd': 'abcde',
            password: 'valid_password',
            users: { userId: id, username: 'user_example '}
        };
    }

    it('should fail if one section is not valid (ex: roomName < 5 chars) -> redirect at /create-room', async () => {
        const agent = request.agent(server);
        const creds = genCreds();
        const before = await Room.countDocuments();

        await agent.post('/register').type('form').send(creds);
        await agent
            .post('/login')
            .type('form')
            .send({ email: creds.email, password: creds.password });

        const res = await agent.post('/create-room').type('form').send(getNewRoom('invalid'));
        await agent.get('/create-room');
        const after = await Room.countDocuments();

        // Verify to be sure the room wasn`t saved in db
        expect(after).toBe(before);
        expect(res.headers.location).toMatch(/\/create-room/i);
    });

    it('should save the room in db if everything is valid -> redirect at /rooms/:id', async () => {
        const agent = request.agent(server);
        const creds = genCreds();

        await agent.post('/register').type('form').send(creds);
        await agent
            .post('/login')
            .type('form')
            .send({ email: creds.email, password: creds.password });

        const newRoom = getNewRoom('valid');

        const res = await agent.post('/create-room').type('form').send(newRoom);
        const location = res.headers.location;
        const place = location.match(/\/rooms\/([a-f0-9]{24})$/i);
        expect(place).not.toBeNull();
        const roomId = place[1]; // place[0] -> rooms

        const room = await Room.findById(roomId);
        expect(room).not.toBeNull();
        expect(room.name).toBe(newRoom.roomName);
        await agent.get(location).expect(200);
    });
});