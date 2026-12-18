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

        stage('Build Docker image') {
            steps {
                bat 'docker build -t todo-app:latest .'
            }
        }
    }
}
