pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
    }

    stages {
        stage('Checkout source code') {
            steps {
                checkout scm
                echo 'Source code downloaded successfully!'
            }
        }
    }
}