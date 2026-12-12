
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Test Image') {
            steps {
                bat 'docker build --target test -t inventory-management-system-test:%BUILD_NUMBER% .'
            }
        }

        stage('Run Automated Tests') {
            steps {
                bat 'docker run --rm inventory-management-system-test:%BUILD_NUMBER%'
            }
        }

        stage('Build Production Image') {
            steps {
                bat 'docker build --target production -t inventory-management-system:%BUILD_NUMBER% .'
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Automated tests passed and production Docker image was built.'
        }

        failure {
            echo 'FAILURE: Please check the pipeline logs.'
        }
    }
}
