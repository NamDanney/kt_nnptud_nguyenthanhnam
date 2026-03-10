const express = require('express')
let router = express.Router()
let userSchema = require('../schemas/users')

// GET ALL - Lấy tất cả user (hỗ trợ query theo username, includes)
router.get('/', async (req, res) => {
    try {
        let queries = req.query;
        let usernameQ = queries.username ? queries.username : '';

        let data = await userSchema.find({
            isDeleted: false,
            username: new RegExp(usernameQ, 'i')
        }).populate({ path: 'role', select: 'name description' })

        res.send(data)
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// GET BY ID - Lấy user theo ID
router.get('/:id', async (req, res) => {
    try {
        let data = await userSchema.findOne({
            isDeleted: false,
            _id: req.params.id
        }).populate({ path: 'role', select: 'name description' })

        if (!data) {
            return res.status(404).send({ message: "ID NOT FOUND" })
        }
        res.send(data)
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// POST /enable - Bật tài khoản (status = true) nếu email và username đúng
router.post('/enable', async (req, res) => {
    try {
        let { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).send({ message: "email và username không được để trống" })
        }

        let user = await userSchema.findOne({
            isDeleted: false,
            email: email,
            username: username
        })

        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" })
        }

        user.status = true
        await user.save()
        res.send({
            message: "Tài khoản đã được bật (status = true)",
            data: user
        })
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// POST /disable - Tắt tài khoản (status = false) nếu email và username đúng
router.post('/disable', async (req, res) => {
    try {
        let { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).send({ message: "email và username không được để trống" })
        }

        let user = await userSchema.findOne({
            isDeleted: false,
            email: email,
            username: username
        })

        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" })
        }

        user.status = false
        await user.save()
        res.send({
            message: "Tài khoản đã được tắt (status = false)",
            data: user
        })
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// POST - Tạo mới user
router.post('/', async (req, res) => {
    try {
        let newUser = new userSchema({
            username: req.body.username,
            password: req.body.password,
            email: req.body.email,
            fullName: req.body.fullName || "",
            avatarUrl: req.body.avatarUrl || "https://i.sstatic.net/l60Hf.png",
            status: req.body.status || false,
            role: req.body.role || null,
            loginCount: req.body.loginCount || 0
        })
        await newUser.save()
        res.status(201).send(newUser)
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).send({ message: "username hoặc email đã tồn tại" })
        }
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// PUT - Cập nhật user theo ID
router.put('/:id', async (req, res) => {
    try {
        let result = await userSchema.findOneAndUpdate(
            { isDeleted: false, _id: req.params.id },
            req.body,
            { new: true }
        ).populate({ path: 'role', select: 'name description' })

        if (!result) {
            return res.status(404).send({ message: "ID NOT FOUND" })
        }
        res.send(result)
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).send({ message: "username hoặc email đã tồn tại" })
        }
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// DELETE - Xoá mềm user theo ID
router.delete('/:id', async (req, res) => {
    try {
        let result = await userSchema.findOne({
            isDeleted: false,
            _id: req.params.id
        })

        if (!result) {
            return res.status(404).send({ message: "ID NOT FOUND" })
        }
        result.isDeleted = true
        await result.save()
        res.send({
            message: "Xoá user thành công",
            data: result
        })
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

module.exports = router;
