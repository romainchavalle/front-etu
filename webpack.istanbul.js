module.exports = {
    module: {
        rules: [
            {
                test: /\.(js|ts)$/,
                loader: 'babel-loader',
                options: {
                    plugins: ['istanbul'],
                    compact: false,
                },
                enforce: 'post',
                include: /src/,
                exclude: [/\.spec\.ts$/, /node_modules/, /cypress/],
            },
        ],
    },
};
