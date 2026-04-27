package server

import (
	"log"
	"net/http"

	"campus-damage-report/internal/handlers"
	"campus-damage-report/internal/middleware"

	"github.com/gin-gonic/gin"
)

func NewRouter(authHandler *handlers.AuthHandler, reportHandler *handlers.ReportHandler, uploadHandler *handlers.UploadHandler) *gin.Engine {
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery(), middleware.CORS())

	if err := r.SetTrustedProxies([]string{"127.0.0.1", "::1"}); err != nil {
		log.Fatalf("failed to configure trusted proxies: %v", err)
	}

	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	r.POST("/api/auth/register", authHandler.Register)
	r.POST("/api/auth/login", authHandler.Login)

	reports := r.Group("/api/reports")
	reports.Use(middleware.AuthMiddleware(authHandler.JWTSecret))
	{
		reports.POST("", reportHandler.CreateReport)
		reports.GET("", reportHandler.GetReports)
		reports.GET("/track/me", reportHandler.TrackReportsForCurrentUser)

		adminReports := reports.Group("/admin")
		adminReports.Use(middleware.AdminOnly())
		{
			adminReports.GET("", reportHandler.GetReports)
			adminReports.GET("/:id", reportHandler.GetReport)
			adminReports.PUT("/:id/status", reportHandler.UpdateReportStatus)

			// ROUTE BARU UNTUK DELETE
			adminReports.DELETE("/:id", reportHandler.DeleteReport)
		}
	}

	r.POST("/api/upload", middleware.AuthMiddleware(authHandler.JWTSecret), uploadHandler.UploadImage)

	return r
}
