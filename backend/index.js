import app from './src/app.js';
import { env } from './src/config/env.js';

const PORT = env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server running in ${env.NODE_ENV} mode on port ${PORT}`);
});
