const { requireAuth } = require('../middleware/auth');

// Чтение остаётся доступным:
// router.get('/', ...)
// router.get('/:id/comments', ...)

// Создание, лайк, редактирование, удаление и комментарии — только по токену:
router.post('/', requireAuth, (req, res, next) => { /* ... */ });
router.patch('/:id/like', requireAuth, (req, res, next) => { /* ... */ });
router.put('/:id', requireAuth, (req, res, next) => { /* ... */ });
router.delete('/:id', requireAuth, (req, res, next) => { /* ... */ });
router.post('/:id/comments', requireAuth, (req, res, next) => { /* ... */ });
