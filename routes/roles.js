const express = require('express')
let router = express.Router()
let roleSchema = require('../schemas/roles')
let userSchema = require('../schemas/users')

// GET ALL - Lấy tất cả role
router.get('/', async (req, res) => {
    try {
        let data = await roleSchema.find({ isDeleted: false })
        res.send(data)
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// GET BY ID - Lấy role theo ID
router.get('/:id', async (req, res) => {
    try {
        let data = await roleSchema.findOne({
            isDeleted: false,
            _id: req.params.id
        })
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

// GET /roles/:id/users - Lấy tất cả user có role là id
router.get('/:id/users', async (req, res) => {
    try {
        let role = await roleSchema.findOne({
            isDeleted: false,
            _id: req.params.id
        })
        if (!role) {
            return res.status(404).send({ message: "Role ID NOT FOUND" })
        }
        let users = await userSchema.find({
            isDeleted: false,
            role: req.params.id
        }).populate({ path: 'role', select: 'name description' })
        res.send(users)
    } catch (error) {
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// POST - Tạo mới role
router.post('/', async (req, res) => {
    try {
        let newRole = new roleSchema({
            name: req.body.name,
            description: req.body.description || ""
        })
        await newRole.save()
        res.status(201).send(newRole)
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).send({ message: "Tên role đã tồn tại" })
        }
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// PUT - Cập nhật role theo ID
router.put('/:id', async (req, res) => {
    try {
        let result = await roleSchema.findOneAndUpdate(
            { isDeleted: false, _id: req.params.id },
            req.body,
            { new: true }
        )
        if (!result) {
            return res.status(404).send({ message: "ID NOT FOUND" })
        }
        res.send(result)
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).send({ message: "Tên role đã tồn tại" })
        }
        res.status(500).send({
            message: "SOMETHING WENT WRONG",
            error: error.message
        })
    }
})

// DELETE - Xoá mềm role theo ID
router.delete('/:id', async (req, res) => {
    try {
        let result = await roleSchema.findOne({
            isDeleted: false,
            _id: req.params.id
        })
        if (!result) {
            return res.status(404).send({ message: "ID NOT FOUND" })
        }
        result.isDeleted = true
        await result.save()
        res.send({
            message: "Xoá role thành công",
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
